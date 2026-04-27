import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { supabase } from '../lib/supabase';

const BRAND = '#2DC4D4';

type Step = 'email' | 'code' | 'password';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  // Step 1: Send the 6-digit code to the user's email
  async function handleSendCode() {
    if (!email) {
      Alert.alert('Please enter your email address.');
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false },
    });
    if (error) {
      Alert.alert('Error', error.message);
    } else {
      setStep('code');
    }
    setLoading(false);
  }

  // Step 2: Verify the code the user received
  async function handleVerifyCode() {
    if (!code) {
      Alert.alert('Please enter the code from your email.');
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.verifyOtp({
      email,
      token: code,
      type: 'email',
    });
    if (error) {
      Alert.alert('Invalid code', 'The code is incorrect or has expired. Please try again.');
    } else {
      setStep('password');
    }
    setLoading(false);
  }

  // Step 3: Set the new password
  async function handleSetPassword() {
    if (!password || !confirm) {
      Alert.alert('Please fill in both fields.');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Passwords do not match', 'Make sure both fields are identical.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Password too short', 'Use at least 6 characters.');
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      Alert.alert('Error', error.message);
    } else {
      Alert.alert(
        'Password updated!',
        'You can now sign in with your new password.',
        [{ text: 'Sign In', onPress: () => router.replace('/') }]
      );
    }
    setLoading(false);
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      <View style={styles.content}>

        {/* ── Step 1: Email ── */}
        {step === 'email' && (
          <>
            <View style={styles.iconBox}>
              <Text style={styles.iconText}>🔑</Text>
            </View>
            <Text style={styles.title}>Forgot password?</Text>
            <Text style={styles.subtitle}>
              Enter your email and we'll send you a 6-digit code to reset your password.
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
              autoFocus
            />
            <TouchableOpacity style={styles.btn} onPress={handleSendCode} disabled={loading}>
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.btnText}>Send Code</Text>
              }
            </TouchableOpacity>
          </>
        )}

        {/* ── Step 2: Enter code ── */}
        {step === 'code' && (
          <>
            <View style={styles.iconBox}>
              <Text style={styles.iconText}>📬</Text>
            </View>
            <Text style={styles.title}>Check your email</Text>
            <Text style={styles.subtitle}>
              We sent a 6-digit code to {email}. Enter it below. Check your spam folder if you don't see it.
            </Text>
            <Text style={styles.label}>CODE FROM EMAIL</Text>
            <TextInput
              style={[styles.input, styles.codeInput]}
              placeholder="········"
              placeholderTextColor="#ccc"
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              maxLength={8}
              autoFocus
            />
            <TouchableOpacity style={styles.btn} onPress={handleVerifyCode} disabled={loading}>
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.btnText}>Verify Code</Text>
              }
            </TouchableOpacity>
            <TouchableOpacity onPress={handleSendCode} style={styles.resendBtn}>
              <Text style={styles.resendText}>Didn't get it? Resend code</Text>
            </TouchableOpacity>
          </>
        )}

        {/* ── Step 3: New password ── */}
        {step === 'password' && (
          <>
            <View style={styles.iconBox}>
              <Text style={styles.iconText}>🔒</Text>
            </View>
            <Text style={styles.title}>Set new password</Text>
            <Text style={styles.subtitle}>
              Choose a strong password you haven't used before.
            </Text>
            <Text style={styles.label}>NEW PASSWORD</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor="#ccc"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoFocus
            />
            <Text style={styles.label}>CONFIRM PASSWORD</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor="#ccc"
              value={confirm}
              onChangeText={setConfirm}
              secureTextEntry
            />
            <TouchableOpacity style={styles.btn} onPress={handleSetPassword} disabled={loading}>
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.btnText}>Update Password</Text>
              }
            </TouchableOpacity>
          </>
        )}

      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 32,
  },
  backBtn: {
    marginTop: 60,
    marginBottom: 32,
  },
  backText: {
    fontSize: 15,
    color: BRAND,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  iconBox: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: '#e8f9fb',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  iconText: {
    fontSize: 32,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1a1a1a',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 15,
    color: '#999',
    lineHeight: 22,
    marginBottom: 32,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#555',
    letterSpacing: 0.8,
    marginBottom: 8,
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
  codeInput: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 8,
    textAlign: 'center',
  },
  btn: {
    backgroundColor: BRAND,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  btnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  resendBtn: {
    alignItems: 'center',
    marginTop: 20,
  },
  resendText: {
    fontSize: 14,
    color: BRAND,
    fontWeight: '600',
  },
});
