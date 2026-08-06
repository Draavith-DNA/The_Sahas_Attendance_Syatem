'use client';

import React, { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Member, useAttendanceStore } from '@/store/useAttendanceStore';
import { Download, QrCode, ShieldCheck, Loader2 } from 'lucide-react';

interface MemberQrCardProps {
  member: Member;
}

export default function MemberQrCard({ member }: MemberQrCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toggleMemberStatus } = useAttendanceStore();
  const [isToggling, setIsToggling] = useState(false);

  const handleToggleActive = async () => {
    setIsToggling(true);
    await toggleMemberStatus(member.id, !member.is_active);
    setIsToggling(false);
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    
    // Create a larger canvas to get a high-quality download image
    const qrCanvas = canvasRef.current;
    const downloadCanvas = document.createElement('canvas');
    const size = 600; // High resolution size for printing
    downloadCanvas.width = size;
    downloadCanvas.height = size;
    
    const context = downloadCanvas.getContext('2d');
    if (!context) return;
    
    // Fill background
    context.fillStyle = '#FFFFFF';
    context.fillRect(0, 0, size, size);
    
    // Draw the QR code from the source canvas onto the download canvas (scale it up)
    context.drawImage(qrCanvas, 20, 20, size - 40, size - 40);
    
    // Convert to URL and trigger download
    const url = downloadCanvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `sahas_qr_${member.roll_number.replace(/[^a-zA-Z0-9]/g, '_')}_${member.name.replace(/\s+/g, '_')}.png`;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col bg-slate-900/40 border border-slate-800 rounded-2xl p-5 shadow-lg backdrop-blur-md transition-all duration-300 hover:border-slate-700/50 hover:shadow-indigo-500/5 hover:-translate-y-0.5">
      {/* Header Info */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="min-w-0">
          <h3 className="text-white font-bold truncate text-base" title={member.name}>
            {member.name}
          </h3>
          <p className="text-xs font-mono text-slate-400 mt-0.5 uppercase tracking-wide">
            {member.roll_number}
          </p>
        </div>
        <button
          onClick={handleToggleActive}
          disabled={isToggling}
          title={member.is_active ? 'Click to deactivate' : 'Click to activate'}
          className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border transition-colors duration-200 ${
            isToggling
              ? 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed'
              : member.is_active
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'
              : 'bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20'
          }`}
        >
          {isToggling ? (
            <Loader2 className="w-2.5 h-2.5 animate-spin" />
          ) : (
            <span className={`w-1.5 h-1.5 rounded-full ${member.is_active ? 'bg-emerald-400' : 'bg-rose-400'}`} />
          )}
          {member.is_active ? 'Active' : 'Inactive'}
        </button>
      </div>

      {/* QR Code visual center */}
      <div className="my-auto flex flex-col items-center justify-center p-4 bg-white rounded-xl shadow-inner relative group overflow-hidden">
        {/* Render canvas with a nice size */}
        <QRCodeCanvas
          id={`qr-canvas-${member.id}`}
          ref={canvasRef}
          value={member.id} // UUID only
          size={180}
          level="H" // High error correction
          includeMargin={true}
          bgColor="#FFFFFF"
          fgColor="#0F172A" // Slate-900 for high scan contrast
        />
        
        {/* Privacy overlay on hover */}
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center text-center p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <ShieldCheck className="text-emerald-400 mb-2" size={32} />
          <span className="text-xs font-bold text-white uppercase tracking-wider mb-1">Privacy Secured</span>
          <span className="text-[10px] text-slate-400 font-mono break-all px-2 select-all">
            {member.id}
          </span>
        </div>
      </div>

      {/* Download Action */}
      <button
        onClick={handleDownload}
        disabled={!member.is_active}
        className="mt-4 w-full py-2.5 px-4 bg-slate-800/80 hover:bg-slate-700/80 disabled:opacity-30 disabled:pointer-events-none text-slate-200 hover:text-white font-medium text-xs rounded-xl flex items-center justify-center gap-2 border border-slate-700/50 hover:border-slate-600 transition-all duration-200"
      >
        <Download size={14} />
        <span>Download QR Code</span>
      </button>
    </div>
  );
}
