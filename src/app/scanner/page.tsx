'use client';

import React, { useEffect } from 'react';
import ScannerEngine from '@/components/ScannerEngine';
import { useAttendanceStore } from '@/store/useAttendanceStore';
import { ArrowLeft, ScanLine, AlertTriangle, Database, Wifi } from 'lucide-react';
import Link from 'next/link';

export default function ScannerPage() {
  const { initialize, fetchMembers, activeSessionId, sessions, members, isOnline, syncQueue, isSimulatedOffline, toggleSimulatedOffline } = useAttendanceStore();

  useEffect(() => {
    initialize();
    fetchMembers();
  }, [initialize, fetchMembers]);

  const activeSession = sessions.find((s) => s.id === activeSessionId);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500/30">
      {/* Background radial effects */}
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
                <ScanLine className="text-indigo-400" size={24} />
                <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
                  QR Scan Engine
                </h1>
              </div>
              <p className="text-sm text-slate-400 mt-1">
                Scan attendee QR codes to register attendance. Fully functional offline.
              </p>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Sync Status (Toggle simulated offline) */}
            <button
              onClick={() => toggleSimulatedOffline()}
              title={isSimulatedOffline ? 'Click to restore network connection' : 'Click to simulate offline network loss'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold uppercase tracking-wider transition-colors duration-200 active:scale-95 ${
                isOnline
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'
                  : isSimulatedOffline
                  ? 'bg-orange-500/10 border-orange-500/20 text-orange-400 hover:bg-orange-500/20'
                  : 'bg-amber-500/10 border-amber-500/20 text-amber-400 hover:bg-amber-500/20'
              }`}
            >
              <Wifi size={14} className={isOnline ? 'animate-pulse' : ''} />
              {isOnline ? 'Sync Online' : isSimulatedOffline ? 'Simulated Offline' : 'Sync Offline'}
            </button>

            {/* Offline Sync Queue Size */}
            {syncQueue.length > 0 && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold rounded-xl animate-pulse">
                Queue: {syncQueue.length} pending
              </span>
            )}

            {/* Cached Members Count */}
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 border border-slate-800 text-slate-300 text-xs font-semibold rounded-xl">
              <Database size={12} />
              <span>Cached: {members.length} members</span>
            </span>
          </div>
        </div>

        {/* Scanner Engine execution layer */}
        {activeSessionId && activeSession ? (
          <div className="space-y-6">
            {/* Active Session Info Banner */}
            <div className="p-4 bg-slate-900/40 border border-indigo-500/20 rounded-3xl flex items-center justify-between gap-4">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-400">Scanning For Session:</span>
                <h2 className="text-lg font-black text-white mt-0.5">{activeSession.title}</h2>
              </div>
              <span className="shrink-0 text-xs text-slate-400 font-mono bg-slate-950/80 px-3.5 py-1.5 rounded-xl border border-slate-900">
                {new Date(activeSession.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })}
              </span>
            </div>

            {/* Scanner component grid */}
            <ScannerEngine />
          </div>
        ) : (
          /* Locked State - No active session */
          <div className="max-w-md mx-auto py-16 px-6 text-center border border-dashed border-slate-800 bg-slate-900/10 rounded-3xl mt-12">
            <div className="p-4 bg-amber-500/10 rounded-full border border-amber-500/20 text-amber-400 w-fit mx-auto mb-4">
              <AlertTriangle size={32} />
            </div>
            <h2 className="text-white font-bold text-lg mb-2">No Active Scanning Session</h2>
            <p className="text-slate-400 text-xs leading-relaxed max-w-sm mx-auto mb-6">
              You must activate an event session in the Planner before using the scanner engine. Checked-in attendance logs are registered to a specific event session.
            </p>
            <Link
              href="/sessions"
              className="inline-flex items-center justify-center gap-1.5 py-3 px-5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-indigo-600/15 hover:shadow-indigo-600/30 transition-all duration-200"
            >
              <span>Go to Session Planner</span>
              <span>→</span>
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
