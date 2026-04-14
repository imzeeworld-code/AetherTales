import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

export function useFeaturedStories() {
  return useQuery({
    queryKey: ['stories', 'featured'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stories')
        .select('*')
        .eq('is_featured', true)
        .eq('is_public', true)
        .order('created_at', { ascending: false })
        .limit(5);
      if (error) throw error;
      return data;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useTrendingStories() {
  return useQuery({
    queryKey: ['stories', 'trending'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stories')
        .select('*')
        .eq('is_public', true)
        .order('view_count', { ascending: false })
        .limit(10);
      if (error) throw error;
      return data;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useStoriesByCategory(category: string) {
  return useQuery({
    queryKey: ['stories', 'category', category],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stories')
        .select('*')
        .eq('category', category)
        .eq('is_public', true)
        .order('like_count', { ascending: false })
        .limit(20);
      if (error) throw error;
      return data;
    },
    enabled: !!category,
  });
}

export function useMyLibrary(userId: string | undefined) {
  return useQuery({
    queryKey: ['library', userId],
    queryFn: async () => {
      if (!userId) return [];
      const { data, error } = await supabase
        .from('library')
        .select('*, story:stories(*)')
        .eq('user_id', userId)
        .order('last_read_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });
}

export function useStory(id: string) {
  return useQuery({
    queryKey: ['story', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stories')
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      // Increment view count
      await supabase.rpc('increment_view_count', { story_id: id });
      return data;
    },
    enabled: !!id,
  });
}

export function useSaveToLibrary() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, storyId }: { userId: string; storyId: string }) => {
      const { data, error } = await supabase
        .from('library')
        .upsert({ user_id: userId, story_id: storyId, last_read_at: new Date().toISOString() })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_, { userId }) => {
      qc.invalidateQueries({ queryKey: ['library', userId] });
    },
  });
}

export function useUpdateProgress() {
  return useMutation({
    mutationFn: async ({ userId, storyId, progress }: { userId: string; storyId: string; progress: number }) => {
      const { error } = await supabase
        .from('library')
        .update({ progress, last_read_at: new Date().toISOString() })
        .eq('user_id', userId)
        .eq('story_id', storyId);
      if (error) throw error;
    },
  });
}
