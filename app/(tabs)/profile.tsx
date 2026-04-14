import React from 'react';
import { View, Text, Pressable, ScrollView, StatusBar, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAuthStore } from '@/store/authStore';
import { router } from 'expo-router';

interface StatCardProps { value: string | number; label: string; emoji: string; }
function StatCard({ value, label, emoji }: StatCardProps) {
  return (
    <View style={{
      flex: 1, backgroundColor: '#1A1A28', borderRadius: 16, padding: 16,
      alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    }}>
      <Text style={{ fontSize: 22 }}>{emoji}</Text>
      <Text style={{ color: '#F1F0FF', fontSize: 22, fontWeight: '800', marginTop: 6 }}>{value}</Text>
      <Text style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, marginTop: 2, textAlign: 'center' }}>{label}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const { user, profile, signOut } = useAuthStore();

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: async () => { await signOut(); router.replace('/(auth)/login'); } },
    ]);
  };

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.[0].toUpperCase() ?? '?';

  return (
    <View style={{ flex: 1, backgroundColor: '#0A0A0F' }}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Header */}
        <LinearGradient
          colors={['#1A0A2E', '#0A0A0F']}
          style={{ paddingTop: 60, paddingHorizontal: 20, paddingBottom: 32, alignItems: 'center' }}
        >
          {/* Avatar */}
          <LinearGradient
            colors={['#7C3AED', '#EC4899']}
            style={{ width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ color: '#fff', fontSize: 32, fontWeight: '800' }}>{initials}</Text>
          </LinearGradient>

          <Text style={{ color: '#F1F0FF', fontSize: 22, fontWeight: '800', marginTop: 14 }}>
            {profile?.full_name || user?.email?.split('@')[0] || 'Storyteller'}
          </Text>
          <Text style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, marginTop: 4 }}>
            {user?.email}
          </Text>

          {/* Subscription badge */}
          <LinearGradient
            colors={profile?.subscription_tier === 'premium' ? ['#F59E0B', '#D97706'] : ['#374151', '#4B5563']}
            style={{ paddingHorizontal: 14, paddingVertical: 5, borderRadius: 100, marginTop: 12 }}
          >
            <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>
              {profile?.subscription_tier === 'premium' ? '⭐ PREMIUM' : '🔓 FREE TIER'}
            </Text>
          </LinearGradient>
        </LinearGradient>

        {/* Stats */}
        <View style={{ paddingHorizontal: 20 }}>
          <Text style={{ color: '#F1F0FF', fontSize: 16, fontWeight: '700', marginBottom: 12 }}>Your Stats</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <StatCard value={profile?.stories_generated ?? 0} label="Stories Generated" emoji="✨" />
            <StatCard value={`${Math.round((profile?.total_reading_time ?? 0) / 60)}h`} label="Reading Time" emoji="📖" />
            <StatCard value="0" label="Bookmarks" emoji="🔖" />
          </View>
        </View>

        {/* Upgrade Banner */}
        {profile?.subscription_tier !== 'premium' && (
          <Pressable style={{ marginHorizontal: 20, marginTop: 24, borderRadius: 16, overflow: 'hidden' }}>
            <LinearGradient
              colors={['#F59E0B', '#D97706']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ padding: 20 }}
            >
              <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800' }}>⭐ Go Premium</Text>
              <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 4, lineHeight: 20 }}>
                Unlimited AI story generation, no ads, offline reading, and exclusive categories.
              </Text>
              <View style={{
                marginTop: 14, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 10,
                paddingHorizontal: 16, paddingVertical: 10, alignSelf: 'flex-start',
              }}>
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>Upgrade Now →</Text>
              </View>
            </LinearGradient>
          </Pressable>
        )}

        {/* Settings */}
        <View style={{ paddingHorizontal: 20, marginTop: 24 }}>
          <Text style={{ color: '#F1F0FF', fontSize: 16, fontWeight: '700', marginBottom: 12 }}>Settings</Text>
          {SETTINGS_ITEMS.map((item, i) => (
            <Pressable
              key={item.label}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: '#1A1A28',
                borderRadius: 14,
                padding: 16,
                marginBottom: 8,
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.06)',
                gap: 12,
              }}
            >
              <Text style={{ fontSize: 20 }}>{item.emoji}</Text>
              <Text style={{ flex: 1, color: '#F1F0FF', fontSize: 14, fontWeight: '500' }}>{item.label}</Text>
              <Text style={{ color: 'rgba(255,255,255,0.3)' }}>›</Text>
            </Pressable>
          ))}
        </View>

        {/* Sign out */}
        <Pressable
          onPress={handleSignOut}
          style={{
            marginHorizontal: 20, marginTop: 12, padding: 16, borderRadius: 14,
            backgroundColor: 'rgba(239,68,68,0.1)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.2)',
            alignItems: 'center',
          }}
        >
          <Text style={{ color: '#EF4444', fontWeight: '700', fontSize: 14 }}>Sign Out</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const SETTINGS_ITEMS = [
  { emoji: '🎨', label: 'Reading Preferences' },
  { emoji: '🔔', label: 'Notifications' },
  { emoji: '📥', label: 'Downloads & Storage' },
  { emoji: '🔒', label: 'Privacy & Security' },
  { emoji: '❓', label: 'Help & Support' },
  { emoji: '⭐', label: 'Rate AetherTales' },
];
