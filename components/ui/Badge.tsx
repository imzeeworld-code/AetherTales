import React from 'react';
import { View, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface BadgeProps {
  label: string;
  gradient?: [string, string];
  size?: 'sm' | 'md';
}

export function Badge({ label, gradient = ['#7C3AED', '#4F46E5'], size = 'md' }: BadgeProps) {
  const pad = size === 'sm' ? { paddingHorizontal: 8, paddingVertical: 3 } : { paddingHorizontal: 12, paddingVertical: 5 };
  const fs = size === 'sm' ? 11 : 12;
  return (
    <LinearGradient
      colors={gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[{ borderRadius: 100 }, pad]}
    >
      <Text style={{ color: '#fff', fontSize: fs, fontWeight: '700', letterSpacing: 0.5 }}>
        {label}
      </Text>
    </LinearGradient>
  );
}
