import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform,
    ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View
} from 'react-native';
import { supabase } from '../lib/supabase';

const BRAND = '#2DC4D4';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [tcAccepted, setTcAccepted] = useState(false);

  async function handleAuth() {
    if (!email || !password) {
      Alert.alert('Please fill in all fields.');
      return;
    }
    setLoading(true);

    if (isSignUp) {
      if (!tcAccepted) {
        Alert.alert('Terms & Conditions', 'Please accept the Terms & Conditions to create an account.');
        setLoading(false);
        return;
      }
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        Alert.alert('Sign up failed', error.message);
      } else if (data.user) {
        Alert.alert(
          'Check your email',
          'We sent you a verification link. Click it to activate your account, then come back and sign in.',
          [{ text: 'OK', onPress: () => setIsSignUp(false) }]
        );
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        Alert.alert('Sign in failed', error.message);
      } else {
        router.replace('/(tabs)');
      }
    }
    setLoading(false);
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Top teal hero */}
      <View style={styles.hero}>
        <View style={styles.circleLarge} />
        <View style={styles.circleSmall} />

        {/* Logo — no box, no frame, just the image */}
        <Image
          source={require('../assets/images/logo.png')}
          style={styles.logoImage}
          resizeMode="contain"
        />

        <Text style={styles.appName}>YourPal2Nepal</Text>
        <Text style={styles.tagline}>Discover. Connect. Experience Nepal.</Text>
      </View>

      {/* Bottom white card */}
      <ScrollView style={styles.card} contentContainerStyle={{ paddingBottom: 8 }} keyboardShouldPersistTaps="handled" bounces={false}>
        <Text style={styles.cardTitle}>
          {isSignUp ? 'Create account' : 'Welcome back'}
        </Text>
        <Text style={styles.cardSubtitle}>
          {isSignUp
            ? 'Join the Nepal community today'
            : 'Sign in to continue your Nepal journey'}
        </Text>

        <Text style={styles.label}>EMAIL</Text>
        <TextInput
          style={styles.input}
          placeholder="you@email.com"
          placeholderTextColor="#ccc"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Text style={styles.label}>PASSWORD</Text>
        <TextInput
          style={styles.input}
          placeholder="••••••••"
          placeholderTextColor="#ccc"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        {!isSignUp && (
          <TouchableOpacity
            onPress={() => router.push('/forgot-password')}
            style={styles.forgotWrap}
          >
            <Text style={styles.forgotText}>Forgot password?</Text>
          </TouchableOpacity>
        )}

        {isSignUp && (
          <TouchableOpacity
            style={styles.tcRow}
            onPress={() => setTcAccepted(!tcAccepted)}
            activeOpacity={0.7}
          >
            <View style={[styles.checkbox, tcAccepted && styles.checkboxChecked]}>
              {tcAccepted && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={styles.tcText}>
              I agree to the{' '}
              <Text style={styles.tcLink}>Terms & Conditions</Text>
              {' '}and{' '}
              <Text style={styles.tcLink}>Privacy Policy</Text>
              {'\n'}
              <Text style={styles.tcSmall}>
                By signing up, you confirm you are 18+ and agree to our community guidelines.
                Contact us at yourpal2nepal@gmail.com with any questions.
              </Text>
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.btn} onPress={handleAuth} disabled={loading}>
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.btnText}>
                {isSignUp ? 'Create Account' : 'Sign In'}
              </Text>
          }
        </TouchableOpacity>

        <TouchableOpacity onPress={() => { setIsSignUp(!isSignUp); setTcAccepted(false); }} style={styles.toggle}>
          <Text style={styles.toggleText}>
            {isSignUp
              ? 'Already have an account? '
              : "Don't have an account? "}
            <Text style={styles.toggleHighlight}>
              {isSignUp ? 'Sign in' : 'Sign up'}
            </Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BRAND,
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 36,
    paddingTop: 60,
    overflow: 'hidden',
  },
  circleLarge: {
    position: 'absolute',
    top: -70,
    right: -70,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  circleSmall: {
    position: 'absolute',
    top: 30,
    left: -50,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
 logoImage: {
    width: 260,
    height: 260,
    marginBottom: 0,
  },
  appName: {
    fontSize: 26,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  tagline: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
  },
  card: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 32,
    paddingTop: 28,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    color: '#999',
    marginBottom: 24,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#555',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#eee',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    marginBottom: 16,
    color: '#1a1a1a',
    backgroundColor: '#fafafa',
  },
  forgotWrap: {
    alignSelf: 'flex-end',
    marginTop: -8,
    marginBottom: 20,
  },
  forgotText: {
    fontSize: 13,
    color: BRAND,
    fontWeight: '600',
  },
  btn: {
    backgroundColor: BRAND,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  btnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  toggle: {
    alignItems: 'center',
    paddingBottom: 8,
  },
  toggleText: {
    fontSize: 14,
    color: '#999',
  },
  toggleHighlight: {
    color: BRAND,
    fontWeight: '700',
  },
  tcRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 16,
    paddingVertical: 4,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#ccc',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
    flexShrink: 0,
  },
  checkboxChecked: {
    backgroundColor: BRAND,
    borderColor: BRAND,
  },
  checkmark: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  tcText: {
    fontSize: 13,
    color: '#555',
    flex: 1,
    lineHeight: 19,
  },
  tcLink: {
    color: BRAND,
    fontWeight: '600',
  },
  tcSmall: {
    fontSize: 11,
    color: '#aaa',
    lineHeight: 16,
  },
});