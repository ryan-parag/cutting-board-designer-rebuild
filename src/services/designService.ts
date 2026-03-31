import { supabase } from '@/supabase';
import type { BoardConfig, BoardMetrics } from '@/types/board';

export interface SavedDesign {
  id: string;
  user_id: string;
  name: string;
  board_type: 'edge' | 'end';
  config: BoardConfig;
  metrics: BoardMetrics;
  unit_system: 'imperial' | 'metric';
  created_at: string;
  updated_at: string;
}

/**
 * Save a design to Supabase for the authenticated user
 */
export async function saveDesignToSupabase(
  designName: string,
  config: BoardConfig,
  metrics: BoardMetrics,
  unitSystem: 'imperial' | 'metric'
) {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('User must be logged in to save designs');
  }

  const designData = {
    user_id: user.id,
    name: designName,
    board_type: config.boardType,
    config,
    metrics,
    unit_system: unitSystem,
    updated_at: new Date().toISOString(),
  };

  // Check if design with this name already exists for this user
  const { data: existing, error: fetchError } = await supabase
    .from('designs')
    .select('id')
    .eq('user_id', user.id)
    .eq('name', designName)
    .single();

  if (fetchError && fetchError.code !== 'PGRST116') {
    throw new Error(`Failed to check existing design: ${fetchError.message}`);
  }

  if (existing) {
    // Update existing design
    const { error: updateError } = await supabase
      .from('designs')
      .update(designData)
      .eq('id', existing.id);

    if (updateError) {
      throw new Error(`Failed to update design: ${updateError.message}`);
    }

    return existing.id;
  } else {
    // Insert new design
    const { data, error: insertError } = await supabase
      .from('designs')
      .insert([designData])
      .select('id')
      .single();

    if (insertError) {
      throw new Error(`Failed to save design: ${insertError.message}`);
    }

    return data?.id;
  }
}

/**
 * Get all designs for the authenticated user
 */
export async function getUserDesigns(): Promise<SavedDesign[]> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('User must be logged in to fetch saved designs');
  }

  const { data, error } = await supabase
    .from('designs')
    .select('*')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch designs: ${error.message}`);
  }

  return data || [];
}

/**
 * Get a specific design by ID
 */
export async function getDesignById(designId: string): Promise<SavedDesign> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('User must be logged in to fetch a design');
  }

  const { data, error } = await supabase
    .from('designs')
    .select('*')
    .eq('id', designId)
    .eq('user_id', user.id)
    .single();

  if (error) {
    throw new Error(`Failed to fetch design: ${error.message}`);
  }

  return data;
}

/**
 * Delete a design
 */
export async function deleteDesign(designId: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('User must be logged in to delete a design');
  }

  const { error } = await supabase
    .from('designs')
    .delete()
    .eq('id', designId)
    .eq('user_id', user.id);

  if (error) {
    throw new Error(`Failed to delete design: ${error.message}`);
  }
}

/**
 * Rename a design
 */
export async function renameDesign(designId: string, newName: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('User must be logged in to rename a design');
  }

  const { error } = await supabase
    .from('designs')
    .update({
      name: newName,
      updated_at: new Date().toISOString(),
    })
    .eq('id', designId)
    .eq('user_id', user.id);

  if (error) {
    throw new Error(`Failed to rename design: ${error.message}`);
  }
}
