import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';

export default function EventDetail() {
  const router = useRouter();
  const { user } = useAuth();
  const { id, title, image_url, location, event_date, description } = useLocalSearchParams();
  const [eventData, setEventData] = useState<any>(null);
  const [host, setHost] = useState<any>(null);
  const [attending, setAttending] = useState(false);
  const [attendeeCount, setAttendeeCount] = useState(0);
  const [capacity, setCapacity] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!id) return;

    // Get attendee count
    supabase
      .from('event_attendees')
      .select('*', { count: 'exact', head: true })
      .eq('event_id', id)
      .then(({ count }) => setAttendeeCount(count || 0));

    // Get event row (for capacity + host info + latest values)
    supabase
      .from('events')
      .select('*')
      .eq('id', id)
      .single()
      .then(async ({ data }) => {
        setEventData(data ?? null);
        setCapacity(data?.capacity ?? null);
        if (!data?.host_user_id) {
          setHost(null);
          return;
        }
        const { data: hostData } = await supabase
          .from('hosts')
          .select('*')
          .eq('user_id', data.host_user_id)
          .maybeSingle();
        setHost(hostData ?? null);
      });

    // Check if current user is attending
    if (user) {
      supabase
        .from('event_attendees')
        .select('id')
        .eq('event_id', id)
        .eq('user_id', user.id)
        .maybeSingle()
        .then(({ data }) => setAttending(!!data));
    }
  }, [id, user]);

  const spotsLeft = capacity !== null ? Math.max(0, capacity - attendeeCount) : null;
  const isFull = spotsLeft !== null && spotsLeft === 0;
  const almostFull = spotsLeft !== null && spotsLeft <= 3 && spotsLeft > 0;
  const displayTitle = eventData?.title || title;
  const displayLocation = eventData?.location || location;
  const displayDescription = eventData?.description || description;
  const displayImageUrl = eventData?.image_url || image_url;
  const displayEventDate = eventData?.event_date || event_date;

  const handleRSVP = async () => {
    if (!user) {
      Alert.alert('Sign in required', 'Please sign in to RSVP for this event.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign In', onPress: () => router.push('/(tabs)/me' as any) },
      ]);
      return;
    }
    if (isFull && !attending) {
      Alert.alert('Event Full', 'Sorry, this event has reached capacity.');
      return;
    }

    setLoading(true);
    if (attending) {
      await supabase.from('event_attendees').delete()
        .eq('event_id', id).eq('user_id', user.id);
      setAttending(false);
      setAttendeeCount(c => c - 1);
    } else {
      await supabase.from('event_attendees').insert({ event_id: id, user_id: user.id });
      setAttending(true);
      setAttendeeCount(c => c + 1);
      Alert.alert('🎉 You\'re going!', 'Your RSVP has been confirmed.');
    }
    setLoading(false);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.imageContainer}>
        <Image source={{ uri: displayImageUrl as string }} style={styles.heroImage} />
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        <Text style={styles.title}>{displayTitle}</Text>
        <View style={styles.row}>
          <Ionicons name="location-outline" size={16} color="#2DC4D4" />
          <Text style={styles.location}>{displayLocation || 'Nepal'}</Text>
        </View>

        <View style={styles.dateBox}>
          <View style={styles.dateItem}>
            <Ionicons name="calendar-outline" size={20} color="#2DC4D4" />
            <Text style={styles.dateLabel}>Date</Text>
            <Text style={styles.dateValue}>{displayEventDate ? new Date(displayEventDate as string).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'TBA'}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.dateItem}>
            <Ionicons name="people-outline" size={20} color="#2DC4D4" />
            <Text style={styles.dateLabel}>Going</Text>
            <Text style={styles.dateValue}>{attendeeCount}{capacity ? `/${capacity}` : ''}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.dateItem}>
            <Ionicons name="ticket-outline" size={20} color={isFull ? '#e53935' : almostFull ? '#f5a623' : '#2DC4D4'} />
            <Text style={styles.dateLabel}>Spots</Text>
            <Text style={[styles.dateValue, isFull && { color: '#e53935' }, almostFull && { color: '#f5a623' }]}>
              {spotsLeft === null ? '∞' : isFull ? 'Full' : `${spotsLeft} left`}
            </Text>
          </View>
        </View>

        {/* Capacity progress bar */}
        {capacity !== null && (
          <View style={styles.capacityCard}>
            <View style={styles.capacityTop}>
              <Text style={[styles.capacityLabel, isFull && { color: '#e53935' }, almostFull && { color: '#f5a623' }]}>
                {isFull ? '😔 This event is full' : almostFull ? `🔥 Only ${spotsLeft} spot${spotsLeft === 1 ? '' : 's'} left!` : `${spotsLeft} of ${capacity} spots available`}
              </Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, {
                width: `${Math.min(100, (attendeeCount / capacity) * 100)}%` as any,
                backgroundColor: isFull ? '#e53935' : almostFull ? '#f5a623' : '#2DC4D4',
              }]} />
            </View>
          </View>
        )}

        <Text style={styles.sectionTitle}>About this Event</Text>
        <Text style={styles.description}>
          {displayDescription || 'Join fellow travelers and locals for an unforgettable evening in Nepal.'}
        </Text>

        {host ? (
          <>
            <Text style={styles.sectionTitle}>Your Host</Text>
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

        <Text style={styles.sectionTitle}>What to Bring</Text>
        <View style={styles.bringList}>
          {['Valid ID', 'Comfortable shoes', 'Cash (NPR)', 'Good vibes ✨'].map((item) => (
            <View key={item} style={styles.bringItem}>
              <Ionicons name="checkmark-circle" size={18} color="#2DC4D4" />
              <Text style={styles.bringText}>{item}</Text>
            </View>
          ))}
        </View>

        <View style={{ height: 100 }} />
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.rsvpBtn, attending && styles.rsvpBtnAttending, (isFull && !attending) && styles.rsvpBtnFull]}
          onPress={handleRSVP}
          disabled={loading || (isFull && !attending)}
        >
          <Text style={styles.rsvpText}>
            {loading ? 'Loading...'
              : attending ? '✓ You\'re Going! (Cancel RSVP)'
              : isFull ? '😔 Event Full'
              : almostFull ? `🔥 RSVP — ${spotsLeft} spot${spotsLeft === 1 ? '' : 's'} left!`
              : '📅 RSVP — It\'s Free!'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9f9f9' },
  imageContainer: { position: 'relative' },
  heroImage: { width: '100%', height: 280, backgroundColor: '#d0f0f3' },
  backBtn: {
    position: 'absolute', top: 52, left: 16,
    backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 20, padding: 8,
  },
  body: { padding: 20 },
  title: { fontSize: 24, fontWeight: '800', color: '#222', marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 16 },
  location: { fontSize: 14, color: '#666' },
  dateBox: {
    backgroundColor: '#fff', borderRadius: 14, padding: 16,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  dateItem: { alignItems: 'center', gap: 4, flex: 1 },
  dateLabel: { fontSize: 11, color: '#999' },
  dateValue: { fontSize: 13, fontWeight: '700', color: '#222', textAlign: 'center' },
  divider: { width: 1, height: 40, backgroundColor: '#eee' },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#222', marginBottom: 10, marginTop: 4 },
  description: { fontSize: 14, color: '#555', lineHeight: 22, marginBottom: 20 },
  bringList: { gap: 8, marginBottom: 20 },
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
    marginBottom: 16,
  },
  hostAvatar: { width: 52, height: 52, borderRadius: 26 },
  hostAvatarFallback: {
    backgroundColor: '#e8f9fb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hostAvatarInitial: { color: '#2DC4D4', fontSize: 20, fontWeight: '800' },
  hostBody: { flex: 1, gap: 3 },
  hostName: { fontSize: 15, fontWeight: '800', color: '#222' },
  hostMeta: { fontSize: 12, color: '#777' },
  hostBio: { fontSize: 12, color: '#555', marginTop: 2, lineHeight: 18 },
  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    padding: 20, backgroundColor: '#fff', borderTopColor: '#eee', borderTopWidth: 1,
  },
  capacityCard: {
    backgroundColor: '#f8f9fb', borderRadius: 14, padding: 14,
    marginBottom: 20, borderWidth: 1, borderColor: '#eee',
  },
  capacityTop: { marginBottom: 10 },
  capacityLabel: { fontSize: 14, fontWeight: '700', color: '#2DC4D4' },
  progressTrack: { height: 8, backgroundColor: '#e8e8e8', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  rsvpBtn: {
    backgroundColor: '#2DC4D4', borderRadius: 12, paddingVertical: 16, alignItems: 'center',
  },
  rsvpBtnAttending: { backgroundColor: '#888' },
  rsvpBtnFull: { backgroundColor: '#f0f0f0' },
  rsvpText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
