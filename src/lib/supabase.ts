import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/**
 * Creates and exports a Supabase client instance configured with
 * environment variables.
 *
 * This client can be imported and used throughout the application for
 * authentication and database operations.
 * 
 * If environment variables are missing, creates a mock client to prevent crashes.
 */
export const supabase: SupabaseClient = (() => {
  // Check if Supabase environment variables are available
  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('⚠️ Supabase environment variables missing. Creating mock client.');
    console.warn('Missing:', {
      VITE_SUPABASE_URL: !supabaseUrl ? 'undefined' : 'defined',
      VITE_SUPABASE_ANON_KEY: !supabaseAnonKey ? 'undefined' : 'defined'
    });
    
    // Create a mock client that prevents crashes
    return createClient(
      'https://mock.supabase.co', // Mock URL
      'mock-anon-key', // Mock key
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
          detectSessionInUrl: false,
        },
      }
    );
  }

  // Create real client with actual environment variables
  return createClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    }
  );
})();
