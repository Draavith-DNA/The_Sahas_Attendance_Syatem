-- Sahas Attendance Database Schema Setup
-- Run this in your Supabase SQL Editor

-- 1. Members Table
CREATE TABLE IF NOT EXISTS public.members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    roll_number TEXT NOT NULL UNIQUE,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Sessions Table
CREATE TABLE IF NOT EXISTS public.sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Attendance Table (with composite unique constraint on session_id and member_id)
CREATE TABLE IF NOT EXISTS public.attendance (
    session_id UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
    member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
    scanned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (session_id, member_id)
);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;

-- 5. Policies (Admin-Only Tool)
-- Since this is an admin-only app, restrict all operations to authenticated users.
-- Alternatively, if admins log in using Supabase Auth, they will be 'authenticated' users.

-- Members Policies
CREATE POLICY "Allow authenticated users full access to members"
    ON public.members
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Sessions Policies
CREATE POLICY "Allow authenticated users full access to sessions"
    ON public.sessions
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Attendance Policies
CREATE POLICY "Allow authenticated users full access to attendance"
    ON public.attendance
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- 6. Indexes for Performance Optimization
CREATE INDEX IF NOT EXISTS idx_members_roll_number ON public.members(roll_number);
CREATE INDEX IF NOT EXISTS idx_attendance_session ON public.attendance(session_id);
CREATE INDEX IF NOT EXISTS idx_attendance_member ON public.attendance(member_id);
