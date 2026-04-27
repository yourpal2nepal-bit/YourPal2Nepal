import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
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
import { ExperienceAvailabilityRange, getRangeSummary, hasUpcomingBookableDate, isDateBookableForExperience } from '../../lib/experience-availability';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';

const BRAND = '#2DC4D4';

export default function ExperienceDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useAuth();

  const [experience, setExperience] = useState<any>(null);
  const [host, setHost] = useState<any>(null);
  const [availabilityRanges, setAvailabilityRanges] = useState<ExperienceAvailabilityRange[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchExperience = useCallback(async () => {
    const { data } = await supabase
      .from('experiences')
      .select('*')
      .eq('id', id)
      .single();
    setExperience(data);

    if (data?.id) {
      const { data: ranges } = await supabase
        .from('experience_availability_ranges')
        .select('starts_on, ends_on, is_open, note')
        .eq('experience_id', data.id)
        .order('starts_on', { ascending: true });
      setAvailabilityRanges((ranges as ExperienceAvailabilityRange[]) ?? []);
    } else {
      setAvailabilityRanges([]);
    }

    if (data?.host_user_id) {
      const { data: hostData } = await supabase
        .from('hosts')
        .select('*')
        .eq('user_id', data.host_user_id)
        .maybeSingle();
      setHost(hostData ?? null);
    } else if (data?.host_id) {
      const { data: hostData } = await supabase
        .from('hosts')
        .select('*')
        .eq('id', data.host_id)
        .maybeSingle();
      setHost(hostData ?? null);
    } else {
      setHost(null);
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchExperience();
    }
  }, [id, fetchExperience]);

  function handleBook() {
    if (!canOpenBooking) {
      Alert.alert('Unavailable', availabilityReason);
      return;
    }

    if (!user) {
      Alert.alert(
        'Sign in required',
        'You need to sign in to book this experience.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Sign In', onPress: () => router.push('/(tabs)/me' as any) },
        ]
      );
      return;
    }
    router.push({ pathname: '/booking/[id]', params: { id: experience.id } });
  }

  if (loading) return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator color={BRAND} />
    </View>
  );
  if (!experience) return <Text style={styles.error}>Experience not found.</Text>;

  const capacity = experience.capacity ?? null;
  const today = new Date();
  const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const isAvailable = isDateBookableForExperience(experience, todayOnly, availabilityRanges);
  const canOpenBooking = hasUpcomingBookableDate(experience, availabilityRanges, todayOnly);
  const availabilityReason = experience.unavailable_reason || 'This experience is currently unavailable.';
  const rangeSummary = getRangeSummary(
    availabilityRanges,
    experience.available_from,
    experience.available_until
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>

        {/* Hero image */}
        <View style={styles.imageWrap}>
          {experience.image_url
            ? <Image source={{ uri: experience.image_url }} style={styles.image} />
            : <View style={[styles.image, styles.placeholder]} />
          }
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.body}>
          <Text style={styles.title}>{experience.title}</Text>

          {experience.location && (
            <View style={styles.metaRow}>
              <Ionicons name="location-outline" size={14} color="#aaa" />
              <Text style={styles.meta}>{experience.location}</Text>
            </View>
          )}

          {(experience.price ?? experience.price_per_person) != null && (
            <Text style={styles.price}>${experience.price ?? experience.price_per_person} per person</Text>
          )}

          {(experience.duration_days || experience.duration_text || experience.next_date) ? (
            <View style={styles.metaInfoCard}>
              {experience.duration_days ? (
                <Text style={styles.metaInfoText}>🗓️ Duration: {experience.duration_days} day{experience.duration_days === 1 ? '' : 's'}</Text>
              ) : null}
              {experience.duration_text ? (
                <Text style={styles.metaInfoText}>⏱️ {experience.duration_text}</Text>
              ) : null}
              {experience.next_date ? (
                <Text style={styles.metaInfoText}>📌 Next date: {experience.next_date}</Text>
              ) : null}
            </View>
          ) : null}

          <View style={[styles.availabilityCard, !isAvailable && styles.availabilityCardOff]}>
            <Text style={[styles.availabilityTitle, !isAvailable && styles.availabilityTitleOff]}>
              {isAvailable ? 'Available to book' : canOpenBooking ? 'Not available today' : 'Currently unavailable'}
            </Text>
            <Text style={styles.availabilityText}>{`Window: ${rangeSummary}`}</Text>
            {!isAvailable && !canOpenBooking ? (
              <Text style={styles.availabilityText}>{availabilityReason}</Text>
            ) : null}
            {!isAvailable && canOpenBooking ? (
              <Text style={styles.availabilityText}>This starts on a later date. Tap below to pick a future date.</Text>
            ) : null}
            {experience.booking_notice ? (
              <Text style={styles.availabilityText}>{experience.booking_notice}</Text>
            ) : null}
          </View>

          {/* Capacity bar */}
          {capacity !== null && (
            <View style={styles.capacityCard}>
              <View style={styles.capacityTop}>
                <View style={styles.capacityLeft}>
                  <Ionicons name="people-outline" size={16} color={BRAND} />
                  <Text style={styles.capacityLabel}>
                    {capacity} spot{capacity === 1 ? '' : 's'} available each day
                  </Text>
                </View>
                <Text style={styles.capacityFraction}>Daily limit</Text>
              </View>
              <Text style={styles.capacityHint}>
                Choose a date on the next screen to see live availability for that day.
              </Text>
            </View>
          )}

          <Text style={styles.sectionLabel}>About this experience</Text>
          <Text style={styles.description}>{experience.description}</Text>

          {host ? (
            <>
              <Text style={styles.sectionLabel}>Your Host</Text>
              <View style={styles.hostCard}>
                {host.photo_url ? (
                  <Image source={{ uri: host.photo_url }} style={styles.hostAvatar} />
                ) : (
                  <View style={[styles.hostAvatar, styles.hostAvatarFallback]}>
                    <Text style={styles.hostAvatarInitial}>
                      {(host.name || 'H').slice(0, 1).toUpperCase()}
                    </Text>
                  </View>
                )}
                <View style={styles.hostBody}>
                  <Text style={styles.hostName}>
                    {host.name || 'Host'}
                    {host.verified ? ' ✓' : ''}
                  </Text>
                  {host.location ? <Text style={styles.hostMeta}>📍 {host.location}</Text> : null}
                  {host.rating != null ? (
                    <Text style={styles.hostMeta}>
                      ⭐ {host.rating} ({host.total_reviews ?? 0} reviews)
                    </Text>
                  ) : null}
                  {host.bio ? <Text style={styles.hostBio}>{host.bio}</Text> : null}
                </View>
              </View>
            </>
          ) : null}

          <Text style={styles.sectionLabel}>What to bring</Text>
          <View style={styles.bringList}>
            {['Valid ID', 'Comfortable shoes', 'Cash (NPR)', 'Good vibes ✨'].map(item => (
              <View key={item} style={styles.bringItem}>
                <Ionicons name="checkmark-circle" size={16} color={BRAND} />
                <Text style={styles.bringText}>{item}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.bookBtn, !canOpenBooking && styles.bookBtnDisabled]}
          onPress={handleBook}
          disabled={!canOpenBooking}
        >
          <Text style={styles.bookBtnText}>
            {canOpenBooking ? (isAvailable ? '🎒 Request to Book' : 'Choose Date to Book') : 'Unavailable for Booking'}
          </Text>
        </TouchableOpacity>
        {!user && (
          <Text style={styles.loginHint}>You will need to sign in to book.</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  imageWrap: { position: 'relative' },
  image: { width: '100%', height: 280, backgroundColor: '#e8f9fb' },
  placeholder: { backgroundColor: '#e8f9fb' },
  backBtn: {
    position: 'absolute', top: 52, left: 16,
    backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 20, padding: 8,
  },

  body: { padding: 20 },
  title: { fontSize: 22, fontWeight: '800', color: '#1a1a1a', marginBottom: 8 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
  meta: { fontSize: 14, color: '#888' },
  price: { fontSize: 20, fontWeight: '800', color: BRAND, marginBottom: 18 },
  metaInfoCard: {
    backgroundColor: '#f8f9fb',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#eee',
    gap: 4,
  },
  metaInfoText: { fontSize: 13, color: '#555', fontWeight: '600' },
  availabilityCard: {
    backgroundColor: '#e9f9f4',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#c9efdf',
    padding: 12,
    marginBottom: 14,
    gap: 4,
  },
  availabilityCardOff: {
    backgroundColor: '#fff0f0',
    borderColor: '#f3d0d0',
  },
  availabilityTitle: { fontSize: 14, fontWeight: '800', color: '#17915e' },
  availabilityTitleOff: { color: '#c94b4b' },
  availabilityText: { fontSize: 12, color: '#666' },

  // Capacity
  capacityCard: {
    backgroundColor: '#f8f9fb',
    borderRadius: 14,
    padding: 14,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: '#eee',
  },
  capacityTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  capacityLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  capacityLabel: { fontSize: 14, fontWeight: '700', color: BRAND },
  capacityFraction: { fontSize: 13, color: '#aaa', fontWeight: '600' },
  capacityHint: { fontSize: 13, color: '#666', lineHeight: 19 },

  sectionLabel: { fontSize: 16, fontWeight: '700', color: '#1a1a1a', marginBottom: 8, marginTop: 4 },
  description: { fontSize: 14, color: '#555', lineHeight: 22, marginBottom: 22 },

  bringList: { gap: 10, marginBottom: 20 },
  bringItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bringText: { fontSize: 14, color: '#444' },
  hostCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#f8f9fb',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#eee',
    padding: 12,
    marginBottom: 18,
  },
  hostAvatar: { width: 52, height: 52, borderRadius: 26 },
  hostAvatarFallback: {
    backgroundColor: '#e8f9fb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hostAvatarInitial: { color: BRAND, fontSize: 20, fontWeight: '800' },
  hostBody: { flex: 1, gap: 3 },
  hostName: { fontSize: 15, fontWeight: '800', color: '#222' },
  hostMeta: { fontSize: 12, color: '#777' },
  hostBio: { fontSize: 12, color: '#555', marginTop: 2, lineHeight: 18 },

  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    padding: 16, paddingBottom: 28,
    backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee',
  },
  bookBtn: {
    backgroundColor: BRAND, borderRadius: 14,
    paddingVertical: 16, alignItems: 'center',
  },
  bookBtnDisabled: {
    backgroundColor: '#c9c9c9',
  },
  bookBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  loginHint: { textAlign: 'center', fontSize: 12, color: '#bbb', marginTop: 8 },
  error: { textAlign: 'center', marginTop: 60, color: '#999' },
});
