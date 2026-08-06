'use client';

import React, { useEffect } from 'react';
import { useAttendanceStore, Session } from '@/store/useAttendanceStore';
import { Calendar, CheckCircle2, ChevronRight, RefreshCw, Scan } from 'lucide-react';

interface SessionListProps {
  selectedSessionId: string | null;
  onSelectSession: (sessionId: string) => void;
}

export default function SessionList({ selectedSessionId, onSelectSession }: SessionListProps) {
  const { sessions, fetchSessions, activeSessionId, setActiveSession, isLoading, error } = useAttendanceStore();

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const formatDate = (dateString: string) => {
    try {
      const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' };
      return new Date(dateString).toLocaleDateString(undefined, options);
    } catch (e) {
      return dateString;
    }
  };

  return (
    <div className="w-full space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-2xl">
        <div className="flex items-center gap-2">
          <Calendar className="text-indigo-400" size={18} />
          <h3 className="text-white font-bold text-sm">Select Event Session</h3>
        </div>
        <button
          onClick={() => fetchSessions()}
          disabled={isLoading}
          className="p-1.5 hover:bg-slate-800 disabled:opacity-50 text-slate-400 hover:text-white rounded-lg border border-transparent hover:border-slate-700/50 transition-all duration-200"
        >
          <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
        </button>
      </div>

      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl">
          {error}
        </div>
      )}

      {/* Sessions list container */}
      <div className="space-y-3">
        {isLoading && sessions.length === 0 ? (
          /* Loading Skeletons */
          [...Array(4)].map((_, i) => (
            <div key={i} className="h-16 bg-slate-900/30 border border-slate-800/60 rounded-2xl animate-pulse" />
          ))
        ) : sessions.length === 0 ? (
          /* Empty state */
          <div className="py-12 text-center bg-slate-900/10 border border-dashed border-slate-800 rounded-2xl">
            <p className="text-slate-500 text-xs">No sessions created yet. Create a session to start check-ins.</p>
          </div>
        ) : (
          sessions.map((session) => {
            const isSelected = selectedSessionId === session.id;
            const isActiveScan = activeSessionId === session.id;

            return (
              <div
                key={session.id}
                onClick={() => onSelectSession(session.id)}
                className={`group flex items-center justify-between p-4 bg-slate-900/30 hover:bg-slate-900/50 border rounded-2xl cursor-pointer transition-all duration-300 ${
                  isSelected
                    ? 'border-indigo-500/60 shadow-lg shadow-indigo-500/5 bg-slate-900/65'
                    : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`p-2.5 rounded-xl shrink-0 transition-colors duration-300 ${
                      isSelected
                        ? 'bg-indigo-500/20 text-indigo-300'
                        : 'bg-slate-950 text-slate-500 group-hover:text-slate-300'
                    }`}
                  >
                    <Calendar size={18} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-white font-bold text-sm truncate leading-snug">
                      {session.title}
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {formatDate(session.date)}
                    </p>
                  </div>
                </div>

                {/* Right side controls (Active for Scanning trigger vs active badge) */}
                <div className="flex items-center gap-2.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                  {isActiveScan ? (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Scanning
                    </span>
                  ) : (
                    <button
                      onClick={() => setActiveSession(session.id)}
                      className="opacity-0 group-hover:opacity-100 focus:opacity-100 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/40 transition-all duration-200"
                    >
                      <Scan size={10} />
                      <span>Set Active</span>
                    </button>
                  )}
                  <ChevronRight size={16} className="text-slate-600 group-hover:text-slate-400 transition-colors duration-200" />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
