-- Supabase Setup Guide for Cutting Board Designer
-- 
-- This SQL script creates the necessary tables for storing board designs.
-- Run this in the Supabase SQL Editor at https://supabase.com/dashboard
--
-- Prerequisites:
-- - You must have Row Level Security (RLS) enabled
-- - Supabase authentication must be configured

-- Create designs table
CREATE TABLE IF NOT EXISTS public.designs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  board_type VARCHAR(20) NOT NULL DEFAULT 'edge' CHECK (board_type IN ('edge', 'end')),
  config JSONB NOT NULL,
  metrics JSONB NOT NULL,
  unit_system VARCHAR(20) NOT NULL DEFAULT 'imperial' CHECK (unit_system IN ('imperial', 'metric')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT unique_user_design_name UNIQUE(user_id, name)
);

-- Create index on user_id for faster queries
CREATE INDEX IF NOT EXISTS designs_user_id_idx ON public.designs(user_id);

-- Create index on updated_at for sorting
CREATE INDEX IF NOT EXISTS designs_updated_at_idx ON public.designs(updated_at DESC);

-- Create index on board_type for filtering
CREATE INDEX IF NOT EXISTS designs_board_type_idx ON public.designs(board_type);

-- Enable Row Level Security
ALTER TABLE public.designs ENABLE ROW LEVEL SECURITY;

-- Create policies for RLS
-- Users can only see their own designs
CREATE POLICY "Users can view their own designs"
  ON public.designs
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can only insert their own designs
CREATE POLICY "Users can insert their own designs"
  ON public.designs
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can only update their own designs
CREATE POLICY "Users can update their own designs"
  ON public.designs
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can only delete their own designs
CREATE POLICY "Users can delete their own designs"
  ON public.designs
  FOR DELETE
  USING (auth.uid() = user_id);

-- Create an updated_at trigger to automatically update the timestamp
CREATE OR REPLACE FUNCTION update_designs_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER designs_updated_at_trigger
BEFORE UPDATE ON public.designs
FOR EACH ROW
EXECUTE FUNCTION update_designs_updated_at();
