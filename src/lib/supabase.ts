import { createClient, SupabaseClient, User } from '@supabase/supabase-js';
import { SUPABASE_CONFIG } from './supabaseSql';
import { UserProfile, PersonalizedRoadmap, SkillItem } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || SUPABASE_CONFIG.url;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || SUPABASE_CONFIG.anonKey;

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

// Local storage fallback keys
const LS_PROFILE_KEY = 'skillgap_user_profile';
const LS_ASSESSMENTS_KEY = 'skillgap_assessments';
const LS_ROADMAPS_KEY = 'skillgap_roadmaps';

export interface ConnectionTestResult {
  connected: boolean;
  endpointReachable: boolean;
  profilesTableExists: boolean;
  assessmentsTableExists: boolean;
  roadmapsTableExists: boolean;
  message: string;
}

export async function testSupabaseConnection(): Promise<ConnectionTestResult> {
  const result: ConnectionTestResult = {
    connected: false,
    endpointReachable: false,
    profilesTableExists: false,
    assessmentsTableExists: false,
    roadmapsTableExists: false,
    message: ''
  };

  try {
    // 1. Probe REST endpoint reachability
    const healthCheck = await fetch(`${supabaseUrl}/rest/v1/`, {
      method: 'GET',
      headers: {
        apikey: supabaseAnonKey
      }
    });

    if (healthCheck.status === 200 || healthCheck.status === 404 || healthCheck.status === 401) {
      result.endpointReachable = true;
    }

    // 2. Test profiles table query
    const { error: profileError } = await supabase.from('profiles').select('id').limit(1);
    if (!profileError) {
      result.profilesTableExists = true;
    }

    // 3. Test assessments table query
    const { error: assessError } = await supabase.from('skill_assessments').select('id').limit(1);
    if (!assessError) {
      result.assessmentsTableExists = true;
    }

    // 4. Test roadmaps table query
    const { error: roadmapsError } = await supabase.from('saved_roadmaps').select('id').limit(1);
    if (!roadmapsError) {
      result.roadmapsTableExists = true;
    }

    result.connected = result.endpointReachable;
    if (result.profilesTableExists) {
      result.message = 'Supabase connected and database tables are verified.';
    } else {
      result.message = 'Supabase API is reachable. Run the generated SQL query in your Supabase SQL editor to create the tables.';
    }
  } catch (err: unknown) {
    result.connected = false;
    result.endpointReachable = false;
    const msg = err instanceof Error ? err.message : String(err);
    result.message = `Connection probe error: ${msg}`;
  }

  return result;
}

export async function getProfile(user: User): Promise<UserProfile> {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (!error && data) {
      return data as UserProfile;
    }
  } catch {
    // fallback to local storage
  }

  // Fallback to local storage or user metadata
  const local = localStorage.getItem(`${LS_PROFILE_KEY}_${user.id}`);
  if (local) {
    try {
      return JSON.parse(local);
    } catch {
      // ignore
    }
  }

  const defaultProfile: UserProfile = {
    id: user.id,
    email: user.email || 'user@example.com',
    full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Tech Professional',
    target_role: 'ai-ml-engineer',
    experience_level: 'Mid-Level (3-5 yrs)',
    created_at: new Date().toISOString()
  };

  return defaultProfile;
}

export async function saveProfile(profile: UserProfile): Promise<{ success: boolean; error?: string }> {
  localStorage.setItem(`${LS_PROFILE_KEY}_${profile.id}`, JSON.stringify(profile));

  try {
    const { error } = await supabase
      .from('profiles')
      .upsert({
        id: profile.id,
        email: profile.email,
        full_name: profile.full_name,
        target_role: profile.target_role,
        experience_level: profile.experience_level,
        updated_at: new Date().toISOString()
      }, { onConflict: 'id' });

    if (error) {
      return { success: true, error: `Saved locally. Remote notice: ${error.message}` };
    }
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return { success: true, error: `Saved locally. Supabase error: ${msg}` };
  }
}

export async function persistAssessment(
  userId: string,
  roleId: string,
  roleTitle: string,
  skills: SkillItem[],
  readinessScore: number
): Promise<{ success: boolean; id?: string }> {
  const record = {
    id: crypto.randomUUID(),
    user_id: userId,
    role_id: roleId,
    role_title: roleTitle,
    skills_data: skills,
    readiness_score: readinessScore,
    critical_gaps_count: skills.filter(s => (s.marketDemand - s.personalProficiency) >= 30).length,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  // Cache locally
  const currentLocal = JSON.parse(localStorage.getItem(`${LS_ASSESSMENTS_KEY}_${userId}`) || '[]');
  const updatedLocal = [record, ...currentLocal.slice(0, 19)];
  localStorage.setItem(`${LS_ASSESSMENTS_KEY}_${userId}`, JSON.stringify(updatedLocal));

  try {
    const { data, error } = await supabase
      .from('skill_assessments')
      .insert([record])
      .select('id')
      .single();

    if (!error && data) {
      return { success: true, id: data.id };
    }
  } catch {
    // silently allow local persist
  }

  return { success: true, id: record.id };
}

export async function persistRoadmap(
  userId: string,
  roadmap: PersonalizedRoadmap
): Promise<{ success: boolean }> {
  // Cache locally
  const currentLocal = JSON.parse(localStorage.getItem(`${LS_ROADMAPS_KEY}_${userId}`) || '[]');
  const filtered = currentLocal.filter((r: PersonalizedRoadmap) => r.id !== roadmap.id);
  const updatedLocal = [roadmap, ...filtered];
  localStorage.setItem(`${LS_ROADMAPS_KEY}_${userId}`, JSON.stringify(updatedLocal));

  try {
    const { error } = await supabase
      .from('saved_roadmaps')
      .upsert({
        id: roadmap.id,
        user_id: userId,
        title: roadmap.roleTitle,
        role_id: roadmap.roleId,
        phases: roadmap.phases,
        completed_milestone_ids: roadmap.completedMilestoneIds,
        estimated_total_weeks: roadmap.estimatedTotalWeeks,
        updated_at: new Date().toISOString()
      }, { onConflict: 'id' });

    if (!error) {
      return { success: true };
    }
  } catch {
    // fallback is already stored
  }

  return { success: true };
}

export async function fetchUserRoadmaps(userId: string): Promise<PersonalizedRoadmap[]> {
  try {
    const { data, error } = await supabase
      .from('saved_roadmaps')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (!error && data && data.length > 0) {
      return data.map(item => ({
        id: item.id,
        roleTitle: item.title,
        roleId: item.role_id,
        createdAt: item.created_at,
        updatedAt: item.updated_at,
        summary: `Target curriculum for ${item.title}`,
        readinessBefore: 65,
        estimatedTotalWeeks: item.estimated_total_weeks || 12,
        phases: item.phases,
        completedMilestoneIds: item.completed_milestone_ids || []
      }));
    }
  } catch {
    // fall back
  }

  const local = localStorage.getItem(`${LS_ROADMAPS_KEY}_${userId}`);
  if (local) {
    try {
      return JSON.parse(local);
    } catch {
      return [];
    }
  }

  return [];
}
