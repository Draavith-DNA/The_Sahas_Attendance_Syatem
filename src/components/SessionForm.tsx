'use client';

import React, { useState } from 'react';
import { useAttendanceStore } from '@/store/useAttendanceStore';
import { CalendarPlus, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

export default function SessionForm() {
  const { createSession, isLoading } = useAttendanceStore();
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date) return;

    setMessage(null);
    try {
      const result = await createSession(title.trim(), date);
      if (result) {
        setMessage({ type: 'success', text: `Session "${result.title}" successfully created!` });
        setTitle('');
      } else {
        setMessage({ type: 'error', text: 'Failed to create event session.' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An unexpected error occurred.' });
    }
  };

  return (
    <div className="w-full max-w-md p-6 bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-xl transition-all duration-300 hover:border-indigo-500/30">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2.5 bg-indigo-500/10 rounded-xl text-indigo-400">
          <CalendarPlus size={22} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white leading-none">Create Event Session</h2>
          <p className="text-xs text-slate-400 mt-1">Schedule a new meetup event</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="title" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Event Title / Name
          </label>
          <input
            type="text"
            id="title"
            placeholder="e.g. Sahas Meetup #12"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={isLoading}
            className="w-full px-4 py-3 bg-slate-950/50 border border-slate-800 text-white rounded-xl placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-200"
          />
        </div>

        <div>
          <label htmlFor="date" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Event Date
          </label>
          <input
            type="date"
            id="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            disabled={isLoading}
            className="w-full px-4 py-3 bg-slate-950/50 border border-slate-800 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-200"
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
          disabled={isLoading || !title.trim() || !date}
          className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/35 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 transition-all duration-200"
        >
          {isLoading ? (
            <>
              <Loader2 className="animate-spin" size={18} />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <CalendarPlus size={18} />
              <span>Create Session</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
