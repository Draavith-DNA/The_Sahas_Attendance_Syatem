'use client';

import React, { useEffect } from 'react';
import MemberForm from '@/components/MemberForm';
import MemberList from '@/components/MemberList';
import { useAttendanceStore } from '@/store/useAttendanceStore';
import { ArrowLeft, Users, ShieldAlert } from 'lucide-react';
import Link from 'next/link';

export default function MembersPage() {
  const { initialize, isOnline, isSimulatedOffline, toggleSimulatedOffline } = useAttendanceStore();

  // Initialize the store once on mount
  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500/30">
      {/* Background decoration */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-violet-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation & Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-8 pb-6 border-b border-slate-900">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="p-2.5 bg-slate-900/60 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white rounded-xl transition-all duration-200"
            >
              <ArrowLeft size={18} />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <Users className="text-indigo-400" size={24} />
                <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
                  Member Directory
                </h1>
              </div>
              <p className="text-sm text-slate-400 mt-1">
                Register members, toggle check-in eligibility, and export static QR codes.
              </p>
            </div>
          </div>

          {/* Network status toast in header */}
          {/* Network status toast in header (Toggle simulated offline) */}
          <button
            onClick={() => toggleSimulatedOffline()}
            title={isSimulatedOffline ? 'Click to restore network connection' : 'Click to simulate offline network loss'}
            className={`self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold uppercase tracking-wider transition-colors duration-200 active:scale-95 ${
              isOnline
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'
                : isSimulatedOffline
                ? 'bg-orange-500/10 border-orange-500/20 text-orange-400 hover:bg-orange-500/20'
                : 'bg-amber-500/10 border-amber-500/20 text-amber-400 hover:bg-amber-500/20'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-450 animate-pulse'}`} />
            {isOnline ? 'Sync Online' : isSimulatedOffline ? 'Simulated Offline' : 'Sync Offline'}
          </button>
        </div>

        {/* Dashboard Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Registration Sidebar */}
          <div className="lg:col-span-4 lg:sticky lg:top-8">
            <MemberForm />
          </div>

          {/* Directory Listings */}
          <div className="lg:col-span-8">
            <MemberList />
          </div>
        </div>
      </div>
    </main>
  );
}
