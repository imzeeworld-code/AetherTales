import React from 'react';
import { View, ViewProps } from 'react-native';
import { BlurView } from 'expo-blur';

interface GlassCardProps extends ViewProps {
  intensity?: number;
  children: React.ReactNode;
  className?: string;
}

export function GlassCard({ intensity = 20, children, style, ...props }: GlassCardProps) {
  return (
    <BlurView
      intensity={intensity}
      tint="dark"
      style={[
        {
          borderRadius: 20,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.10)',
        },
        style,
      ]}
      {...(props as any)}
    >
      <View style={{ backgroundColor: 'rgba(255,255,255,0.04)', flex: 1 }}>
        {children}
      </View>
    </BlurView>
  );
}
