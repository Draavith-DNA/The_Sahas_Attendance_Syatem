'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { Users, Calendar, ScanLine, Shield, Info, Network } from 'lucide-react';
import { useAttendanceStore } from '@/store/useAttendanceStore';

export default function Home() {
  const { initialize, isOnline } = useAttendanceStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 relative overflow-hidden flex flex-col justify-between selection:bg-indigo-500/30">
      {/* Decorative gradient glowing spheres */}
      <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Main Container */}
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex-1 flex flex-col justify-center">
        {/* Banner header */}
        <div className="text-center space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-widest rounded-full">
            <Shield size={14} />
            <span>Admin-Only Control Panel</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight">
            Sahas <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-violet-400 bg-clip-text text-transparent">Attendance</span>
          </h1>
          
          <p className="max-w-xl mx-auto text-base sm:text-lg text-slate-400 font-medium">
            High-speed, privacy-first offline QR code scanning system designed for seamless auditorium event check-ins.
          </p>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto w-full">
          {/* Card 1: Members */}
          <Link
            href="/members"
            className="group flex flex-col justify-between p-6 bg-slate-900/40 hover:bg-slate-900/70 border border-slate-900 hover:border-indigo-500/30 rounded-3xl transition-all duration-300 hover:shadow-indigo-500/5 hover:-translate-y-1"
          >
            <div className="space-y-4">
              <div className="p-3 bg-indigo-500/10 group-hover:bg-indigo-500/20 text-indigo-400 rounded-2xl w-fit transition-colors duration-300">
                <Users size={24} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors duration-200">
                  Member Directory
                </h2>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  Manage members, register new users, and export static QR code cards.
                </p>
              </div>
            </div>
            <div className="mt-8 text-xs font-bold text-indigo-400 group-hover:translate-x-1 transition-transform duration-300 inline-flex items-center gap-1">
              <span>Manage Directory</span>
              <span>→</span>
            </div>
          </Link>

          {/* Card 2: Sessions */}
          <Link
            href="/sessions"
            className="group flex flex-col justify-between p-6 bg-slate-900/40 hover:bg-slate-900/70 border border-slate-900 hover:border-indigo-500/30 rounded-3xl transition-all duration-300 hover:shadow-indigo-500/5 hover:-translate-y-1"
          >
            <div className="space-y-4">
              <div className="p-3 bg-indigo-500/10 group-hover:bg-indigo-500/20 text-indigo-400 rounded-2xl w-fit transition-colors duration-300">
                <Calendar size={24} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors duration-200">
                  Session Planner
                </h2>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  Create meetup session events, select active check-ins, and inspect database history logs.
                </p>
              </div>
            </div>
            <div className="mt-8 text-xs font-bold text-indigo-400 group-hover:translate-x-1 transition-transform duration-300 inline-flex items-center gap-1">
              <span>Manage Sessions</span>
              <span>→</span>
            </div>
          </Link>

          {/* Card 3: Scanning Engine */}
          <Link
            href="/scanner"
            className="group flex flex-col justify-between p-6 bg-slate-900/40 hover:bg-slate-900/70 border border-slate-900 hover:border-indigo-500/30 rounded-3xl transition-all duration-300 hover:shadow-indigo-500/5 hover:-translate-y-1"
          >
            <div className="space-y-4">
              <div className="p-3 bg-indigo-500/10 group-hover:bg-indigo-500/20 text-indigo-400 rounded-2xl w-fit transition-colors duration-300">
                <ScanLine size={24} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors duration-200">
                  QR Scan Engine
                </h2>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  Continuous scan camera feed. Validates locally in memory, debounces repeats, and syncs queue.
                </p>
              </div>
            </div>
            <div className="mt-8 text-xs font-bold text-indigo-400 group-hover:translate-x-1 transition-transform duration-300 inline-flex items-center gap-1">
              <span>Launch Scanner</span>
              <span>→</span>
            </div>
          </Link>
        </div>

        {/* Informative Footer Box */}
        <div className="mt-16 max-w-2xl mx-auto bg-slate-900/30 border border-slate-900 rounded-2xl p-4 flex gap-3 text-xs leading-relaxed text-slate-400">
          <Info className="text-indigo-400 shrink-0 mt-0.5" size={16} />
          <div>
            <span className="font-bold text-slate-300">Privacy Notice:</span> Member QR codes contain only the member database UUID. Check-ins are debounced locally, stored in IndexedDB queue, and synced in the background. Currently operating:
            <span className={`inline-flex items-center gap-1 ml-1 px-1.5 py-0.5 rounded border font-semibold ${
              isOnline ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
            }`}>
              {isOnline ? 'Online Sync Mode' : 'Offline Buffer Mode'}
            </span>
          </div>
        </div>
      </div>

      {/* Developer note */}
      <footer className="text-center py-6 border-t border-slate-900/50 text-[10px] tracking-wider uppercase font-semibold text-slate-600">
        Sahas Attendance v1.0.0 • Admin Panel
      </footer>
    </main>
  );
}
