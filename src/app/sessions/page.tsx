'use client';

import React, { useEffect, useState } from 'react';
import SessionForm from '@/components/SessionForm';
import SessionList from '@/components/SessionList';
import AttendanceHistory from '@/components/AttendanceHistory';
import { useAttendanceStore } from '@/store/useAttendanceStore';
import { ArrowLeft, Calendar, Scan, Info } from 'lucide-react';
import Link from 'next/link';

export default function SessionsPage() {
  const { initialize, activeSessionId, sessions, isOnline, isSimulatedOffline, toggleSimulatedOffline } = useAttendanceStore();
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);

  // Initialize the store once on mount
  useEffect(() => {
    initialize();
  }, [initialize]);

  // Automatically select the active scan session on load if none selected
  useEffect(() => {
    if (activeSessionId) {
      setSelectedSessionId(activeSessionId);
    } else if (sessions.length > 0 && !selectedSessionId) {
      setSelectedSessionId(sessions[0].id);
    }
  }, [activeSessionId, sessions, selectedSessionId]);

  const activeSessionTitle = sessions.find((s) => s.id === activeSessionId)?.title;
  const inspectedSessionTitle = sessions.find((s) => s.id === selectedSessionId)?.title;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500/30">
      {/* Decorative gradient elements */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-violet-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />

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
                <Calendar className="text-indigo-400" size={24} />
                <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
                  Session Planner
                </h1>
              </div>
              <p className="text-sm text-slate-400 mt-1">
                Schedule event meetups, manage active scan sessions, and inspect historical check-ins.
              </p>
            </div>
          </div>

          {/* Sync status badge */}
          {/* Sync status badge (Toggle simulated offline) */}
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

        {/* Global Scan Status Banner */}
        <div className="mb-6">
          {activeSessionId ? (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/25 rounded-2xl flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-sm text-emerald-400">
                <Scan size={18} className="animate-pulse shrink-0" />
                <span>
                  Active Scan Target: <strong className="text-white">{activeSessionTitle}</strong>
                </span>
              </div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 bg-slate-900/80 px-2.5 py-1 rounded-lg border border-slate-800">
                Ready for Scanner Engine
              </span>
            </div>
          ) : (
            <div className="p-4 bg-amber-500/10 border border-amber-500/25 rounded-2xl flex items-start gap-2.5 text-sm text-amber-400">
              <Info size={18} className="shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block font-bold">No Active Scan Session</strong>
                <span className="text-xs text-slate-400 mt-1 block">
                  Hover over a session below and click <strong>"Set Active"</strong>. The QR scanner engine relies on this active target to record logs correctly.
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Sidebar: Creator & List */}
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-8">
            <SessionForm />
            <SessionList
              selectedSessionId={selectedSessionId}
              onSelectSession={(id) => setSelectedSessionId(id)}
            />
          </div>

          {/* Right Content: Attendance Logs */}
          <div className="lg:col-span-8 space-y-4">
            <div className="p-4 bg-slate-900/40 border border-slate-850 rounded-2xl">
              <h3 className="text-white font-black text-base truncate">
                {inspectedSessionTitle ? `Logs: ${inspectedSessionTitle}` : 'Attendance Logs'}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Inspect checklist logs, search participants, and download summaries.
              </p>
            </div>
            <AttendanceHistory sessionId={selectedSessionId} />
          </div>
        </div>
      </div>
    </main>
  );
}
