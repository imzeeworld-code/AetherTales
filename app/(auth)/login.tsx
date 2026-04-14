import React, { useState } from 'react';
import {
  View, Text, TextInput, Pressable, KeyboardAvoidingView,
  Platform, ScrollView, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { AnimatedButton } from '@/components/ui/AnimatedButton';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'login' | 'signup'>('login');

  const handleAuth = async () => {
    if (!email || !password) { setError('Please fill all fields'); return; }
    setLoading(true);
    setError('');
    try {
      if (mode === 'login') {
        const { error: e } = await supabase.auth.signInWithPassword({ email, password });
        if (e) throw e;
        router.replace('/(tabs)');
      } else {
        const { error: e } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: '' } },
        });
        if (e) throw e;
        setError('Check your email for a confirmation link!');
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#0A0A0F' }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Background gradient */}
      <LinearGradient
        colors={['#1A0A2E', '#0A0A0F', '#0A0A0F']}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 300 }}
      />

      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 32 }}>
        {/* Logo */}
        <View style={{ alignItems: 'center', marginBottom: 48 }}>
          <Text style={{ fontSize: 48 }}>📖</Text>
          <Text style={{ fontSize: 32, fontWeight: '800', color: '#F1F0FF', marginTop: 12, letterSpacing: -1 }}>
            AetherTales
          </Text>
          <Text style={{ color: 'rgba(241,240,255,0.5)', marginTop: 6, fontSize: 15 }}>
            Stories that move your soul
          </Text>
        </View>

        {/* Mode toggle */}
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: '#1A1A28',
            borderRadius: 14,
            padding: 4,
            marginBottom: 28,
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.08)',
          }}
        >
          {(['login', 'signup'] as const).map((m) => (
            <Pressable
              key={m}
              onPress={() => setMode(m)}
              style={{
                flex: 1,
                paddingVertical: 10,
                borderRadius: 10,
                backgroundColor: mode === m ? '#7C3AED' : 'transparent',
                alignItems: 'center',
              }}
            >
              <Text style={{ color: '#fff', fontWeight: '600', fontSize: 14 }}>
                {m === 'login' ? 'Sign In' : 'Sign Up'}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Email */}
        <View style={{ marginBottom: 14 }}>
          <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, marginBottom: 6, fontWeight: '600', letterSpacing: 0.5 }}>
            EMAIL
          </Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="your@email.com"
            placeholderTextColor="rgba(255,255,255,0.25)"
            keyboardType="email-address"
            autoCapitalize="none"
            style={{
              backgroundColor: '#1A1A28',
              borderRadius: 14,
              padding: 16,
              color: '#F1F0FF',
              fontSize: 15,
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.10)',
            }}
          />
        </View>

        {/* Password */}
        <View style={{ marginBottom: 24 }}>
          <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, marginBottom: 6, fontWeight: '600', letterSpacing: 0.5 }}>
            PASSWORD
          </Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            placeholderTextColor="rgba(255,255,255,0.25)"
            secureTextEntry
            style={{
              backgroundColor: '#1A1A28',
              borderRadius: 14,
              padding: 16,
              color: '#F1F0FF',
              fontSize: 15,
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.10)',
            }}
          />
        </View>

        {error ? (
          <View
            style={{
              backgroundColor: error.includes('email') ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
              borderRadius: 12,
              padding: 12,
              marginBottom: 16,
              borderWidth: 1,
              borderColor: error.includes('email') ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)',
            }}
          >
            <Text style={{ color: error.includes('email') ? '#10B981' : '#EF4444', fontSize: 13, textAlign: 'center' }}>
              {error}
            </Text>
          </View>
        ) : null}

        <AnimatedButton
          label={loading ? '...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          onPress={handleAuth}
          gradient={['#7C3AED', '#4F46E5']}
          size="lg"
          disabled={loading}
        />

        {mode === 'login' && (
          <Pressable style={{ marginTop: 16, alignItems: 'center' }}>
            <Text style={{ color: '#7C3AED', fontSize: 14, fontWeight: '600' }}>
              Forgot Password?
            </Text>
          </Pressable>
        )}

        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 32, marginBottom: 24 }}>
          <View style={{ flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.10)' }} />
          <Text style={{ color: 'rgba(255,255,255,0.3)', marginHorizontal: 16, fontSize: 12 }}>OR CONTINUE WITH</Text>
          <View style={{ flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.10)' }} />
        </View>

        <Pressable
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#1A1A28',
            borderRadius: 14,
            padding: 16,
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.10)',
            gap: 10,
          }}
        >
          <Text style={{ fontSize: 20 }}>🔑</Text>
          <Text style={{ color: '#F1F0FF', fontSize: 15, fontWeight: '600' }}>Continue with Google</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
