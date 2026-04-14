import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string | null;
          full_name: string | null;
          avatar_url: string | null;
          bio: string | null;
          subscription_tier: 'free' | 'premium';
          stories_generated: number;
          total_reading_time: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
      };
      stories: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          content: string;
          summary: string | null;
          category: string;
          cover_url: string | null;
          tone: string | null;
          length_type: 'short_story' | 'novella' | 'chapter' | 'series_starter';
          word_count: number;
          is_public: boolean;
          is_featured: boolean;
          view_count: number;
          like_count: number;
          tags: string[];
          prompt_used: string | null;
          ai_model: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['stories']['Row'], 'id' | 'created_at' | 'updated_at' | 'view_count' | 'like_count'>;
        Update: Partial<Database['public']['Tables']['stories']['Insert']>;
      };
      library: {
        Row: {
          id: string;
          user_id: string;
          story_id: string;
          progress: number;
          last_read_at: string;
          is_favorite: boolean;
          is_downloaded: boolean;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['library']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['library']['Insert']>;
      };
      bookmarks: {
        Row: {
          id: string;
          user_id: string;
          story_id: string;
          position: number;
          note: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['bookmarks']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['bookmarks']['Insert']>;
      };
    };
  };
};
