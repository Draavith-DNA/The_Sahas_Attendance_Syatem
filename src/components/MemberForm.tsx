'use client';

import React, { useState } from 'react';
import { useAttendanceStore } from '@/store/useAttendanceStore';
import { UserPlus, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

export default function MemberForm() {
  const { addMember, isLoading } = useAttendanceStore();
  const [name, setName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !rollNumber.trim()) return;

    setMessage(null);
    try {
      const result = await addMember(name.trim(), rollNumber.trim());
      if (result) {
        setMessage({ type: 'success', text: `Member "${result.name}" successfully registered!` });
        setName('');
        setRollNumber('');
      } else {
        setMessage({ type: 'error', text: 'Failed to add member. Roll number might already exist.' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An unexpected error occurred.' });
    }
  };

  return (
    <div className="w-full max-w-md p-6 bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-xl transition-all duration-300 hover:border-indigo-500/30">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2.5 bg-indigo-500/10 rounded-xl text-indigo-400">
          <UserPlus size={22} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white leading-none">Register New Member</h2>
          <p className="text-xs text-slate-400 mt-1">Create a static QR code profile</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Full Name
          </label>
          <input
            type="text"
            id="name"
            placeholder="John Doe"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isLoading}
            className="w-full px-4 py-3 bg-slate-950/50 border border-slate-800 text-white rounded-xl placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-200"
          />
        </div>

        <div>
          <label htmlFor="rollNumber" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Roll Number / UID
          </label>
          <input
            type="text"
            id="rollNumber"
            placeholder="SAHAS-2026-001"
            required
            value={rollNumber}
            onChange={(e) => setRollNumber(e.target.value)}
            disabled={isLoading}
            className="w-full px-4 py-3 bg-slate-950/50 border border-slate-800 text-white rounded-xl placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-200"
          />
        </div>

        {message && (
          <div
            className={`flex items-start gap-2.5 p-3.5 rounded-xl border text-sm animate-fade-in ${
              message.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle size={18} className="shrink-0 mt-0.5" />
            ) : (
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading || !name.trim() || !rollNumber.trim()}
          className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/35 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 transition-all duration-200"
        >
          {isLoading ? (
            <>
              <Loader2 className="animate-spin" size={18} />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <UserPlus size={18} />
              <span>Add Member</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
