import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { get as idbGet, set as idbSet } from 'idb-keyval';

// Interfaces
export interface Member {
  id: string;
  name: string;
  roll_number: string;
  is_active: boolean;
  created_at?: string;
}

export interface Session {
  id: string;
  title: string;
  date: string;
  created_at?: string;
}

export interface AttendanceRecord {
  session_id: string;
  member_id: string;
  scanned_at: string;
}

interface AttendanceState {
  // State
  members: Member[];
  sessions: Session[];
  activeSessionId: string | null;
  scannedUuids: Set<string>; // Temporary in-memory set to prevent double scans
  syncQueue: AttendanceRecord[]; // Scans queued for background sync
  isOnline: boolean;
  isSimulatedOffline: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  initialize: () => Promise<void>;
  setOnlineStatus: (status: boolean) => void;
  fetchMembers: () => Promise<void>;
  fetchSessions: () => Promise<void>;
  createSession: (title: string, date: string) => Promise<Session | null>;
  addMember: (name: string, rollNumber: string) => Promise<Member | null>;
  toggleMemberStatus: (memberId: string, isActive: boolean) => Promise<boolean>;
  toggleSimulatedOffline: () => void;
  setActiveSession: (sessionId: string | null) => void;
  
  // Scanner / Attendance Actions
  registerScan: (memberId: string) => Promise<{ success: boolean; message: string }>;
  syncOfflineQueue: () => Promise<void>;
}

const SYNC_QUEUE_KEY = 'sahas_attendance_sync_queue';
const MEMBERS_CACHE_KEY = 'sahas_members_cache';
const SESSIONS_CACHE_KEY = 'sahas_sessions_cache';

export const useAttendanceStore = create<AttendanceState>((set, get) => ({
  // Initial State
  members: [],
  sessions: [],
  activeSessionId: null,
  scannedUuids: new Set<string>(),
  syncQueue: [],
  isOnline: typeof window !== 'undefined' ? window.navigator.onLine : true,
  isSimulatedOffline: false,
  isLoading: false,
  error: null,

  // Actions
  initialize: async () => {
    // 1. Load sync queue from IndexedDB
    try {
      const storedQueue = (await idbGet(SYNC_QUEUE_KEY)) as AttendanceRecord[] | undefined;
      if (storedQueue) {
        set({ syncQueue: storedQueue });
      }
    } catch (err) {
      console.error('Failed to load offline sync queue from IndexedDB:', err);
    }

    // 2. Load cached members and sessions from IndexedDB
    try {
      const cachedMembers = (await idbGet(MEMBERS_CACHE_KEY)) as Member[] | undefined;
      if (cachedMembers) {
        set({ members: cachedMembers });
      }

      const cachedSessions = (await idbGet(SESSIONS_CACHE_KEY)) as Session[] | undefined;
      if (cachedSessions) {
        set({ sessions: cachedSessions });
      }
    } catch (err) {
      console.error('Failed to load cached members/sessions from IndexedDB:', err);
    }

    // 3. Set up online status listener in browser
    if (typeof window !== 'undefined') {
      const updateOnlineStatus = () => {
        if (get().isSimulatedOffline) {
          set({ isOnline: false });
          return;
        }
        const online = window.navigator.onLine;
        get().setOnlineStatus(online);
        if (online) {
          get().syncOfflineQueue();
        }
      };

      window.addEventListener('online', updateOnlineStatus);
      window.addEventListener('offline', updateOnlineStatus);
      
      // Perform initial sync if online
      if (window.navigator.onLine && !get().isSimulatedOffline) {
        get().syncOfflineQueue();
      }
    }
  },

  setOnlineStatus: (status: boolean) => {
    // Only update if not currently in simulated offline mode
    if (get().isSimulatedOffline) {
      set({ isOnline: false });
    } else {
      set({ isOnline: status });
    }
  },

  toggleSimulatedOffline: () => {
    const nextSimulated = !get().isSimulatedOffline;
    const nextOnline = nextSimulated ? false : (typeof window !== 'undefined' ? window.navigator.onLine : true);
    set({
      isSimulatedOffline: nextSimulated,
      isOnline: nextOnline
    });
    
    // Automatically trigger queue sync when coming back online
    if (nextOnline) {
      get().syncOfflineQueue();
    }
  },

  fetchMembers: async () => {
    set({ isLoading: true, error: null });
    const { isOnline } = get();

    if (!isOnline) {
      // Offline: we rely on cached members loaded during initialize
      set({ isLoading: false });
      return;
    }

    try {
      const { data, error } = await supabase
        .from('members')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;

      if (data) {
        set({ members: data });
        // Cache to IndexedDB
        await idbSet(MEMBERS_CACHE_KEY, data);
      }
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch members' });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchSessions: async () => {
    set({ isLoading: true, error: null });
    const { isOnline } = get();

    if (!isOnline) {
      // Offline: rely on cached sessions
      set({ isLoading: false });
      return;
    }

    try {
      const { data, error } = await supabase
        .from('sessions')
        .select('*')
        .order('date', { ascending: false });

      if (error) throw error;

      if (data) {
        set({ sessions: data });
        // Cache to IndexedDB
        await idbSet(SESSIONS_CACHE_KEY, data);
      }
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch sessions' });
    } finally {
      set({ isLoading: false });
    }
  },

  createSession: async (title: string, date: string) => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('sessions')
        .insert([{ title, date }])
        .select()
        .single();

      if (error) throw error;

      if (data) {
        const updatedSessions = [data, ...get().sessions];
        set({ sessions: updatedSessions });
        await idbSet(SESSIONS_CACHE_KEY, updatedSessions);
        return data;
      }
    } catch (err: any) {
      set({ error: err.message || 'Failed to create session' });
    } finally {
      set({ isLoading: false });
    }
    return null;
  },

  addMember: async (name: string, rollNumber: string) => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('members')
        .insert([{ name, roll_number: rollNumber, is_active: true }])
        .select()
        .single();

      if (error) throw error;

      if (data) {
        const updatedMembers = [...get().members, data].sort((a, b) => a.name.localeCompare(b.name));
        set({ members: updatedMembers });
        await idbSet(MEMBERS_CACHE_KEY, updatedMembers);
        return data;
      }
    } catch (err: any) {
      set({ error: err.message || 'Failed to add member' });
    } finally {
      set({ isLoading: false });
    }
    return null;
  },

  toggleMemberStatus: async (memberId: string, isActive: boolean) => {
    set({ isLoading: true, error: null });
    try {
      const { error } = await supabase
        .from('members')
        .update({ is_active: isActive })
        .eq('id', memberId);

      if (error) throw error;

      const updatedMembers = get().members.map((m) =>
        m.id === memberId ? { ...m, is_active: isActive } : m
      );
      set({ members: updatedMembers });
      await idbSet(MEMBERS_CACHE_KEY, updatedMembers);
      return true;
    } catch (err: any) {
      set({ error: err.message || 'Failed to toggle member status' });
      return false;
    } finally {
      set({ isLoading: false });
    }
  },

  setActiveSession: (sessionId: string | null) => {
    set({ 
      activeSessionId: sessionId,
      scannedUuids: new Set<string>() // Clear double scan prevention when session changes
    });
  },

  registerScan: async (memberId: string) => {
    const { activeSessionId, scannedUuids, members, isOnline, syncQueue } = get();

    if (!activeSessionId) {
      return { success: false, message: 'No active session selected' };
    }

    // 1. Double scan check (in-memory debounce)
    if (scannedUuids.has(memberId)) {
      return { success: false, message: 'Already scanned in this session' };
    }

    // 2. Validate member exists in local memory
    const member = members.find((m) => m.id === memberId);
    if (!member) {
      return { success: false, message: 'Invalid member QR code' };
    }

    if (!member.is_active) {
      return { success: false, message: 'Member is inactive' };
    }

    const timestamp = new Date().toISOString();
    const record: AttendanceRecord = {
      session_id: activeSessionId,
      member_id: memberId,
      scanned_at: timestamp,
    };

    // 3. Mark as scanned in-memory immediately for debouncing
    const updatedUuids = new Set(scannedUuids);
    updatedUuids.add(memberId);
    set({ scannedUuids: updatedUuids });

    // 4. Offline-Optimistic Flow
    if (!isOnline) {
      // Append to offline queue
      const updatedQueue = [...syncQueue, record];
      set({ syncQueue: updatedQueue });
      await idbSet(SYNC_QUEUE_KEY, updatedQueue);
      return { success: true, message: `Offline-saved: ${member.name}` };
    }

    // Online Flow: Try to push to Supabase directly
    try {
      const { error } = await supabase.from('attendance').insert([
        {
          session_id: record.session_id,
          member_id: record.member_id,
          scanned_at: record.scanned_at,
        },
      ]);

      if (error) {
        // If it's a unique constraint error, treat as success but indicate they were already present
        if (error.code === '23505') {
          return { success: true, message: `${member.name} already recorded` };
        }
        throw error;
      }

      return { success: true, message: `Checked in: ${member.name}` };
    } catch (err: any) {
      console.error('Supabase write failed, queueing offline:', err);
      // Fallback: Queue offline if network error occurred on write
      const updatedQueue = [...syncQueue, record];
      set({ syncQueue: updatedQueue });
      await idbSet(SYNC_QUEUE_KEY, updatedQueue);
      return { success: true, message: `Queued offline (Network Err): ${member.name}` };
    }
  },

  syncOfflineQueue: async () => {
    const { syncQueue, isOnline } = get();
    if (!isOnline || syncQueue.length === 0) return;

    set({ isLoading: true });
    
    // Process items in the queue
    const remainingQueue = [...syncQueue];
    const failedToSync: AttendanceRecord[] = [];

    for (const record of remainingQueue) {
      try {
        const { error } = await supabase.from('attendance').insert([
          {
            session_id: record.session_id,
            member_id: record.member_id,
            scanned_at: record.scanned_at,
          },
        ]);

        // Ignore composite key conflict (23505) because it's already sync'd
        if (error && error.code !== '23505') {
          throw error;
        }
      } catch (err) {
        console.error('Failed to sync record:', record, err);
        failedToSync.push(record);
      }
    }

    // Update queue state with any failures
    set({ syncQueue: failedToSync, isLoading: false });
    await idbSet(SYNC_QUEUE_KEY, failedToSync);
  },
}));
