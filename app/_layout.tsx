import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { LoadingScreen } from '../components/loading-screen';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';

const BRAND = '#2DC4D4';

export default function RootLayout() {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  // When true, the ENTIRE navigator is replaced with the loading screen.
  // This means tabs can't fight the redirect — they don't exist on screen.
  const [signingOut, setSigningOut] = useState(false);
  const didRedirect = useRef(false);

  // ── Sign-out handler ──
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        didRedirect.current = false;
        setSigningOut(true);
        // Let the animation play (1400 ms), then navigate to login
        setTimeout(() => {
          setSigningOut(false);
          router.replace('/');
        }, 1600);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  // ── Route protection ──
  useEffect(() => {
    if (loading || signingOut) return;

    const inTabsGroup = segments[0] === '(tabs)';
    const inDetailsGroup = segments[0] === 'details';
    const inBookingGroup = segments[0] === 'booking';
    const onPublicRoute =
      segments[0] === 'forgot-password' || segments[0] === 'reset-password';

    if (!user && (inTabsGroup || inDetailsGroup || inBookingGroup)) {
      router.replace('/');
    } else if (user && !inTabsGroup && !inDetailsGroup && !inBookingGroup && !onPublicRoute) {
      if (!didRedirect.current) {
        didRedirect.current = true;
        router.replace('/(tabs)');
      }
    } else {
      didRedirect.current = false;
    }
  }, [user, loading, segments, signingOut]);

  // Show loading animation on startup OR during sign-out
  if (loading || signingOut) {
    return <LoadingScreen />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="forgot-password" options={{ headerShown: false }} />
      <Stack.Screen name="reset-password" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="booking" options={{ headerShown: false }} />
      <Stack.Screen name="details" options={{ headerShown: false }} />
      <Stack.Screen name="community" options={{ headerShown: false }} />
    </Stack>
  );
}
