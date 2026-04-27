import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

const BRAND = '#2DC4D4';

type Event = {
  id: string;
  title: string;
  description: string;
  location: string;
  event_date: string;
  image_url: string;
};

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('events')
      .select('id, title, description, location, event_date, image_url')
      .eq('id', id)
      .single()
      .then(({ data }) => {
        setEvent(data ?? null);
        setLoading(false);
      });
  }, [id]);

  const handleRsvp = () => {
    if (!user) {
      Alert.alert('Sign in required', 'You need to sign in to RSVP for this event.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Go to Sign In', onPress: () => router.push('/(tabs)/me') },
      ]);
    } else {
      Alert.alert('Coming soon', 'RSVP will be available shortly.');
    }
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={BRAND} size="large" />
      </View>
    );
  }

  if (!event) {
    return (
      <View style={styles.center}>
        <Text style={styles.notFound}>Event not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {event.image_url && (
        <Image source={{ uri: event.image_url }} style={styles.image} />
      )}
      <View style={styles.body}>
        <Text style={styles.title}>{event.title}</Text>
        <Text style={styles.meta}>📍 {event.location}</Text>
        <Text style={styles.meta}>🗓 {formatDate(event.event_date)}</Text>
        <Text style={styles.description}>{event.description}</Text>
        <TouchableOpacity style={styles.button} onPress={handleRsvp}>
          <Text style={styles.buttonText}>RSVP</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  container: { flex: 1, backgroundColor: '#fff' },
  image: { width: '100%', height: 240 },
  body: { padding: 20 },
  title: { fontSize: 22, fontWeight: '700', color: '#111', marginBottom: 8 },
  meta: { fontSize: 14, color: '#555', marginBottom: 4 },
  description: { fontSize: 15, color: '#444', lineHeight: 22, marginBottom: 32, marginTop: 12 },
  button: {
    backgroundColor: BRAND,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  notFound: { fontSize: 16, color: '#888' },
});
