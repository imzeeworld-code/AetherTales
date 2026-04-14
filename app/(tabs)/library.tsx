import React from 'react';
import { View, Text, FlatList, Pressable, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAuthStore } from '@/store/authStore';
import { useMyLibrary } from '@/hooks/useStories';
import { StoryCard } from '@/components/cards/StoryCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export default function LibraryScreen() {
  const { user } = useAuthStore();
  const { data: library, isLoading } = useMyLibrary(user?.id);

  return (
    <View style={{ flex: 1, backgroundColor: '#0A0A0F' }}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#1A0A1A', '#0A0A0F']}
        style={{ paddingTop: 60, paddingHorizontal: 20, paddingBottom: 20 }}
      >
        <Text style={{ color: '#F1F0FF', fontSize: 28, fontWeight: '800', letterSpacing: -0.5 }}>
          My Library
        </Text>
        <Text style={{ color: 'rgba(241,240,255,0.5)', fontSize: 14, marginTop: 4 }}>
          {library?.length ?? 0} stories saved
        </Text>
      </LinearGradient>

      {isLoading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <LoadingSpinner />
        </View>
      ) : library && library.length > 0 ? (
        <FlatList
          data={library}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
          renderItem={({ item }) => (
            <View style={{ marginBottom: 16 }}>
              <StoryCard
                story={item.story}
                onPress={(id) => router.push(`/reader/${id}`)}
                size="lg"
              />
              {/* Progress bar */}
              <View style={{ marginTop: 8, height: 3, backgroundColor: '#1A1A28', borderRadius: 2 }}>
                <View
                  style={{
                    height: 3,
                    width: `${item.progress || 0}%`,
                    backgroundColor: '#7C3AED',
                    borderRadius: 2,
                  }}
                />
              </View>
              <Text style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, marginTop: 4 }}>
                {item.progress || 0}% read
              </Text>
            </View>
          )}
        />
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 }}>
          <Text style={{ fontSize: 64 }}>📚</Text>
          <Text style={{ color: '#F1F0FF', fontSize: 22, fontWeight: '800', marginTop: 20, textAlign: 'center' }}>
            Your library is empty
          </Text>
          <Text style={{ color: 'rgba(255,255,255,0.4)', fontSize: 15, marginTop: 10, textAlign: 'center', lineHeight: 22 }}>
            Save stories you love or generate your own AI masterpiece
          </Text>
          <Pressable onPress={() => router.push('/generate')} style={{ marginTop: 32 }}>
            <LinearGradient
              colors={['#7C3AED', '#4F46E5']}
              style={{ paddingHorizontal: 28, paddingVertical: 16, borderRadius: 16 }}
            >
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>✨ Generate a Story</Text>
            </LinearGradient>
          </Pressable>
        </View>
      )}
    </View>
  );
}
