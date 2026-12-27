import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEliop } from '../context/EliopContext';
import { COLORS, FONTS, RADII, SHADOWS } from '../theme/tokens';
import { EliopLogo } from '../components/common/EliopLogo';

export function LoginScreen() {
  const { signIn, signUp, signInDemo } = useEliop();
  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('aminu@enovatelab.org');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }
    setError('');
    setInfo('');
    setLoading(true);
    try {
      if (isSignUp) {
        const res = await signUp(email.trim(), password, fullName.trim() || 'Team Member');
        if (!res.ok) setError(res.message || 'Sign up failed.');
        else if (res.message) setInfo(res.message);
      } else {
        const res = await signIn(email.trim(), password);
        if (!res.ok) setError(res.message || 'Invalid login credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollCenter}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.card, SHADOWS.elevated]}>
            <View style={styles.brandBlock}>
              <EliopLogo />
              <Text style={styles.subtitle}>
                Enovate Lab Integrated Operations Platform
              </Text>
            </View>

            {isSignUp && (
              <View style={styles.field}>
                <Text style={styles.label}>Full Name</Text>
                <TextInput
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Aminu Muhammad"
                  placeholderTextColor={COLORS.textMuted}
                  style={styles.input}
                />
              </View>
            )}

            <View style={styles.field}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="aminu@enovatelab.org"
                placeholderTextColor={COLORS.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Enter your Operations Hub password"
                placeholderTextColor={COLORS.textMuted}
                secureTextEntry
                style={styles.input}
              />
            </View>

            {!!error && <Text style={styles.errorText}>{error}</Text>}
            {!!info && <Text style={styles.infoText}>{info}</Text>}

            <Pressable
              onPress={handleSubmit}
              disabled={loading}
              style={({ pressed }) => [
                styles.submitBtn,
                pressed && { backgroundColor: COLORS.navyHover },
                loading && { opacity: 0.7 },
              ]}
            >
              {loading ? (
                <ActivityIndicator color={COLORS.textInverse} />
              ) : (
                <Text style={styles.submitText}>
                  {isSignUp ? 'Create Account' : 'Sign In'}
                </Text>
              )}
            </Pressable>

            <Pressable
              onPress={() => {
                setError('');
                setInfo('');
                setIsSignUp((v) => !v);
              }}
              style={styles.switchBtn}
            >
              <Text style={styles.switchText}>
                {isSignUp
                  ? 'Already have an account? Sign in'
                  : "Don't have an account? Sign up"}
              </Text>
            </Pressable>

            <Pressable onPress={signInDemo} style={styles.demoBtn}>
              <Text style={styles.demoText}>Preview in Offline Demo Mode</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  scrollCenter: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xxl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 28,
  },
  brandBlock: {
    alignItems: 'center',
    marginBottom: 26,
    gap: 10,
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 13.5,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  field: {
    marginBottom: 16,
  },
  label: {
    fontFamily: FONTS.medium,
    fontWeight: '500',
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  input: {
    minHeight: 46,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    fontFamily: FONTS.regular,
    fontSize: 14.5,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.background,
  },
  errorText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.rose,
    marginBottom: 12,
  },
  infoText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.emeraldDark,
    marginBottom: 12,
  },
  submitBtn: {
    minHeight: 48,
    borderRadius: RADII.md,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  submitText: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 15,
    color: COLORS.textInverse,
  },
  switchBtn: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  switchText: {
    fontFamily: FONTS.medium,
    fontSize: 13.5,
    color: COLORS.navy,
  },
  demoBtn: {
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  demoText: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    color: COLORS.textMuted,
    textDecorationLine: 'underline',
  },
});
