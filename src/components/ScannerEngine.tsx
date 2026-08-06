'use client';

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { useAttendanceStore } from '@/store/useAttendanceStore';
import { Scan, ShieldAlert, CheckCircle, HelpCircle, UserCheck, AlertTriangle } from 'lucide-react';

// Dynamically import ScannerWrapper with SSR disabled
const ScannerWrapper = dynamic(() => import('./ScannerWrapper'), {
  ssr: false,
  loading: () => (
    <div className="w-full aspect-video bg-slate-900 border border-slate-800 rounded-2xl flex flex-col items-center justify-center text-slate-500 gap-3 animate-pulse">
      <Scan className="animate-spin" size={32} />
      <span className="text-xs">Initializing camera feed...</span>
    </div>
  ),
});

type ScanStatus = 'idle' | 'success' | 'duplicate' | 'error';

interface ScanLog {
  id: string;
  name: string;
  roll: string;
  time: string;
  status: 'success' | 'duplicate' | 'error';
  message: string;
}

export default function ScannerEngine() {
  const { activeSessionId, registerScan, members } = useAttendanceStore();
  
  const [scanStatus, setScanStatus] = useState<ScanStatus>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [scanLogs, setScanLogs] = useState<ScanLog[]>([]);
  
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Clear timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleQrScan = async (text: string) => {
    // Prevent scanning triggers while showing active feedback flash overlay
    if (scanStatus !== 'idle') return;

    if (!activeSessionId) {
      setScanStatus('error');
      setStatusMessage('No active session selected');
      triggerReset(2000);
      return;
    }

    // Extract UUID format from scanned text
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const cleanUuid = text.trim();

    if (!uuidRegex.test(cleanUuid)) {
      setScanStatus('error');
      setStatusMessage('Invalid QR payload format');
      
      const newLog: ScanLog = {
        id: Math.random().toString(),
        name: 'Invalid QR Code',
        roll: 'N/A',
        time: new Date().toLocaleTimeString(),
        status: 'error',
        message: 'Scanned QR payload is not a valid UUID',
      };
      setScanLogs((prev) => [newLog, ...prev.slice(0, 4)]);
      triggerReset(1500);
      return;
    }

    // Validate if the member exists in local memory before invoking registration action
    const member = members.find((m) => m.id === cleanUuid);
    if (!member) {
      setScanStatus('error');
      setStatusMessage('Member UUID not found in directory');
      
      const newLog: ScanLog = {
        id: Math.random().toString(),
        name: 'Unknown Member',
        roll: 'N/A',
        time: new Date().toLocaleTimeString(),
        status: 'error',
        message: 'UUID does not exist in local cache',
      };
      setScanLogs((prev) => [newLog, ...prev.slice(0, 4)]);
      triggerReset(2000);
      return;
    }

    // Call store check-in handler
    const response = await registerScan(cleanUuid);
    const logTime = new Date().toLocaleTimeString();

    if (response.success) {
      if (response.message.includes('Already scanned')) {
        // Fallback check if scannedUuids Set caught it
        setScanStatus('duplicate');
        setStatusMessage(`${member.name}: Already Scanned`);
        
        const newLog: ScanLog = {
          id: member.id,
          name: member.name,
          roll: member.roll_number,
          time: logTime,
          status: 'duplicate',
          message: 'Double scan prevented',
        };
        setScanLogs((prev) => [newLog, ...prev.slice(0, 4)]);
      } else {
        setScanStatus('success');
        setStatusMessage(response.message);
        
        const newLog: ScanLog = {
          id: member.id,
          name: member.name,
          roll: member.roll_number,
          time: logTime,
          status: 'success',
          message: response.message,
        };
        setScanLogs((prev) => [newLog, ...prev.slice(0, 4)]);
      }
    } else {
      // Handles 'Already scanned' or status deactivation
      const isDuplicate = response.message.includes('Already');
      setScanStatus(isDuplicate ? 'duplicate' : 'error');
      setStatusMessage(response.message);

      const newLog: ScanLog = {
        id: member.id,
        name: member.name,
        roll: member.roll_number,
        time: logTime,
        status: isDuplicate ? 'duplicate' : 'error',
        message: response.message,
      };
      setScanLogs((prev) => [newLog, ...prev.slice(0, 4)]);
    }

    triggerReset(1500);
  };

  const triggerReset = (delay: number) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setScanStatus('idle');
      setStatusMessage('');
    }, delay);
  };

  // Determine flash overlays styles
  const getOverlayStyles = () => {
    switch (scanStatus) {
      case 'success':
        return 'bg-emerald-500/20 border-emerald-500 text-emerald-400 opacity-100';
      case 'duplicate':
        return 'bg-amber-500/20 border-amber-500 text-amber-400 opacity-100';
      case 'error':
        return 'bg-rose-500/20 border-rose-500 text-rose-400 opacity-100';
      default:
        return 'bg-transparent border-transparent opacity-0 pointer-events-none';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
      {/* QR Camera Feed Card */}
      <div className="lg:col-span-7 flex flex-col items-center">
        <div className="w-full relative aspect-video sm:aspect-square md:aspect-video rounded-3xl overflow-hidden border border-slate-900 shadow-2xl">
          {/* Main camera component wrapper */}
          <ScannerWrapper onScan={handleQrScan} />

          {/* Flash Feedback Screen Tint Overlay (Non-Blocking) */}
          <div
            className={`absolute inset-0 border-8 backdrop-blur-[1px] flex flex-col items-center justify-center p-6 text-center transition-all duration-200 z-10 ${getOverlayStyles()}`}
          >
            {scanStatus === 'success' && (
              <div className="p-4 bg-emerald-500/10 rounded-full border border-emerald-500/20 animate-scale-up">
                <CheckCircle size={44} className="animate-pulse" />
              </div>
            )}
            {scanStatus === 'duplicate' && (
              <div className="p-4 bg-amber-500/10 rounded-full border border-amber-500/20 animate-scale-up">
                <AlertTriangle size={44} className="animate-pulse" />
              </div>
            )}
            {scanStatus === 'error' && (
              <div className="p-4 bg-rose-500/10 rounded-full border border-rose-500/20 animate-scale-up">
                <ShieldAlert size={44} className="animate-pulse" />
              </div>
            )}
            
            <h3 className="mt-4 text-xl sm:text-2xl font-black tracking-tight text-white drop-shadow-md">
              {statusMessage}
            </h3>
          </div>

          {/* Static Scan Crosshair overlay when idle */}
          {scanStatus === 'idle' && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-48 h-48 border-2 border-dashed border-indigo-500/40 rounded-3xl flex items-center justify-center">
                <div className="w-4 h-4 border-t-2 border-l-2 border-indigo-400 absolute top-12 left-12" />
                <div className="w-4 h-4 border-t-2 border-r-2 border-indigo-400 absolute top-12 right-12" />
                <div className="w-4 h-4 border-b-2 border-l-2 border-indigo-400 absolute bottom-12 left-12" />
                <div className="w-4 h-4 border-b-2 border-r-2 border-indigo-400 absolute bottom-12 right-12" />
                <Scan size={24} className="text-indigo-400/40 animate-pulse" />
              </div>
            </div>
          )}
        </div>

        <p className="text-xs text-slate-500 mt-4 text-center">
          Place member QR code card within the camera viewport. Continuous scanning mode is running.
        </p>
      </div>

      {/* Door Scan Log Stream (Last 5 scans) */}
      <div className="lg:col-span-5 space-y-4 w-full">
        <div className="p-4 bg-slate-900/40 border border-slate-850 rounded-2xl">
          <div className="flex items-center gap-2">
            <UserCheck className="text-indigo-400" size={18} />
            <h3 className="text-white font-bold text-sm">Door Scan Stream</h3>
          </div>
          <p className="text-[10px] text-slate-400 mt-1">Live scan updates for the active check-in session.</p>
        </div>

        <div className="space-y-3.5">
          {scanLogs.length === 0 ? (
            <div className="py-14 border border-dashed border-slate-800/80 bg-slate-900/10 rounded-2xl text-center text-slate-500 text-xs">
              Waiting for check-in scans...
            </div>
          ) : (
            scanLogs.map((log) => (
              <div
                key={log.id}
                className={`p-4 border rounded-2xl flex items-start justify-between gap-3 text-xs animate-slide-in transition-all duration-200 ${
                  log.status === 'success'
                    ? 'border-emerald-500/25 bg-emerald-500/5'
                    : log.status === 'duplicate'
                    ? 'border-amber-500/25 bg-amber-500/5'
                    : 'border-rose-500/25 bg-rose-500/5'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white truncate max-w-[120px]">{log.name}</span>
                    <span className="font-mono text-[10px] text-slate-400 shrink-0 uppercase">{log.roll}</span>
                  </div>
                  <p
                    className={`text-[10px] mt-1 ${
                      log.status === 'success'
                        ? 'text-emerald-400'
                        : log.status === 'duplicate'
                        ? 'text-amber-400'
                        : 'text-rose-400'
                    }`}
                  >
                    {log.message}
                  </p>
                </div>
                <span className="text-[10px] text-slate-500 font-mono shrink-0">{log.time}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
