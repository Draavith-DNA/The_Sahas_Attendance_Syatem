'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAttendanceStore } from '@/store/useAttendanceStore';
import { Table, RefreshCw, Download, Search, CheckCircle, Clock } from 'lucide-react';

interface AttendanceHistoryProps {
  sessionId: string | null;
}

interface JoinedAttendanceRecord {
  scanned_at: string;
  member: {
    id: string;
    name: string;
    roll_number: string;
  };
}

export default function AttendanceHistory({ sessionId }: AttendanceHistoryProps) {
  const { isOnline } = useAttendanceStore();
  const [records, setRecords] = useState<JoinedAttendanceRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchHistory = useCallback(async () => {
    if (!sessionId) return;
    setIsLoading(true);
    setError(null);

    // If offline, we cannot make complex relational join queries to Supabase
    if (!isOnline) {
      setError('Relational attendance logs are unavailable offline. Showing active online data only.');
      setRecords([]);
      setIsLoading(false);
      return;
    }

    try {
      const { data, error: queryError } = await supabase
        .from('attendance')
        .select(`
          scanned_at,
          member:members (
            id,
            name,
            roll_number
          )
        `)
        .eq('session_id', sessionId)
        .order('scanned_at', { ascending: false });

      if (queryError) throw queryError;

      // Filter out any records where member might be null due to database deletes
      const validRecords = (data as any[] || [])
        .filter((r) => r.member)
        .map((r) => ({
          scanned_at: r.scanned_at,
          member: {
            id: r.member.id,
            name: r.member.name,
            roll_number: r.member.roll_number,
          },
        }));

      setRecords(validRecords);
    } catch (err: any) {
      console.error('Failed to fetch attendance history:', err);
      setError(err.message || 'Failed to fetch attendance history');
    } finally {
      setIsLoading(false);
    }
  }, [sessionId, isOnline]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleExportCSV = () => {
    if (records.length === 0) return;

    const headers = ['Name', 'Roll Number', 'Scanned At'];
    const rows = records.map((r) => [
      `"${r.member.name.replace(/"/g, '""')}"`,
      `"${r.member.roll_number.replace(/"/g, '""')}"`,
      `"${new Date(r.scanned_at).toLocaleString()}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    // Create clean download link
    link.setAttribute('href', url);
    link.setAttribute('download', `attendance_session_${sessionId?.slice(0, 8)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatTime = (timeString: string) => {
    try {
      return new Date(timeString).toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    } catch (e) {
      return timeString;
    }
  };

  // Filter local state based on search query
  const filteredRecords = records.filter(
    (r) =>
      r.member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.member.roll_number.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!sessionId) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 bg-slate-900/10 border border-dashed border-slate-800 rounded-2xl text-center">
        <Table className="text-slate-600 mb-3" size={28} />
        <h4 className="text-slate-400 font-bold text-sm">No Session Selected</h4>
        <p className="text-slate-500 text-xs mt-1">Select an event session from the list to load logs.</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4">
      {/* Controls panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-2xl">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
          <input
            type="text"
            placeholder="Search attendees..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-950/40 border border-slate-800 text-white text-xs rounded-xl placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-200"
          />
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 rounded-xl">
            Total Scanned: {records.length}
          </span>

          <button
            onClick={handleExportCSV}
            disabled={records.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:pointer-events-none text-slate-200 hover:text-white text-xs font-semibold rounded-xl border border-slate-700/50 transition-all duration-200"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>

          <button
            onClick={fetchHistory}
            disabled={isLoading}
            className="p-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300 hover:text-white border border-slate-700/50 rounded-xl transition-all duration-200"
          >
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs rounded-xl">
          {error}
        </div>
      )}

      {/* Attendance Table */}
      <div className="bg-slate-900/20 border border-slate-800/80 rounded-2xl overflow-hidden">
        {isLoading && records.length === 0 ? (
          <div className="py-20 text-center text-slate-500 text-xs animate-pulse">
            Loading check-in logs...
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="py-20 text-center text-slate-500 text-xs">
            {searchQuery ? 'No matching attendees found.' : 'No scans recorded yet for this session.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800/80 bg-slate-900/35 text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  <th className="py-3.5 px-4 w-12 text-center">#</th>
                  <th className="py-3.5 px-4">Attendee Name</th>
                  <th className="py-3.5 px-4">Roll Number</th>
                  <th className="py-3.5 px-4 w-32">Scan Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40 text-xs">
                {filteredRecords.map((record, index) => (
                  <tr key={record.member.id} className="hover:bg-slate-900/20 transition-colors duration-150">
                    <td className="py-3 px-4 text-center font-mono text-slate-500">{filteredRecords.length - index}</td>
                    <td className="py-3 px-4 font-bold text-white">{record.member.name}</td>
                    <td className="py-3 px-4 font-mono text-slate-300">{record.member.roll_number}</td>
                    <td className="py-3 px-4 text-slate-400 inline-flex items-center gap-1.5 mt-0.5">
                      <Clock size={12} className="text-slate-500" />
                      <span>{formatTime(record.scanned_at)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
