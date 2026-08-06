'use client';

import React, { useEffect, useState } from 'react';
import { useAttendanceStore } from '@/store/useAttendanceStore';
import MemberQrCard from './MemberQrCard';
import { Search, Users, RefreshCw, Filter, Shield } from 'lucide-react';

export default function MemberList() {
  const { members, fetchMembers, isLoading, error } = useAttendanceStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  // Handle filtering
  const filteredMembers = members.filter((member) => {
    const matchesSearch =
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.roll_number.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' && member.is_active) ||
      (statusFilter === 'inactive' && !member.is_active);

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="w-full space-y-6">
      {/* Search and Filters bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-2xl">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
          <input
            type="text"
            placeholder="Search by name or roll number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-950/40 border border-slate-800 text-white text-sm rounded-xl placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-200"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
            <Filter size={14} />
            <span>Filter:</span>
          </div>
          
          <div className="flex bg-slate-950/60 p-1 rounded-xl border border-slate-800/80">
            {(['all', 'active', 'inactive'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setStatusFilter(filter)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium uppercase tracking-wider transition-all duration-200 ${
                  statusFilter === filter
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          <button
            onClick={() => fetchMembers()}
            disabled={isLoading}
            title="Refresh Member List"
            className="p-2.5 bg-slate-800/60 hover:bg-slate-700/60 disabled:opacity-50 text-slate-300 hover:text-white border border-slate-700/50 rounded-xl transition-all duration-200"
          >
            <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm rounded-2xl flex items-center gap-2">
          <span>{error}</span>
        </div>
      )}

      {/* Skeletons when loading and list is empty */}
      {isLoading && members.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-slate-900/30 border border-slate-800/60 rounded-2xl p-5 h-80 animate-pulse flex flex-col justify-between">
              <div>
                <div className="h-5 bg-slate-800 rounded-md w-2/3 mb-2" />
                <div className="h-3 bg-slate-800/60 rounded-md w-1/3" />
              </div>
              <div className="w-full aspect-square bg-slate-800/40 rounded-xl my-4 flex items-center justify-center" />
              <div className="h-10 bg-slate-800 rounded-xl w-full" />
            </div>
          ))}
        </div>
      ) : filteredMembers.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center py-16 px-4 bg-slate-900/20 border border-dashed border-slate-800 rounded-2xl text-center">
          <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-full text-slate-600 mb-4">
            <Users size={32} />
          </div>
          <h3 className="text-white font-bold text-lg mb-1">No Members Found</h3>
          <p className="text-slate-500 text-sm max-w-xs">
            {searchQuery || statusFilter !== 'all'
              ? 'Try modifying your search query or filter options.'
              : 'Add members using the form to start generating static QR codes.'}
          </p>
        </div>
      ) : (
        /* Members Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredMembers.map((member) => (
            <MemberQrCard key={member.id} member={member} />
          ))}
        </div>
      )}
    </div>
  );
}
