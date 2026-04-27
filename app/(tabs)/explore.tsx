import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { supabase } from '../../lib/supabase';

const BRAND = '#2DC4D4';

type DateFilter = 'all' | 'today' | 'weekend' | 'month';

const DATE_FILTERS: { key: DateFilter; label: string }[] = [
  { key: 'all', label: 'All Dates' },
  { key: 'today', label: 'Today' },
  { key: 'weekend', label: 'This Weekend' },
  { key: 'month', label: 'This Month' },
];

function matchesDateFilter(eventDate: string | null, filter: DateFilter): boolean {
  if (filter === 'all') return true;
  if (!eventDate) return false;

  const ev = new Date(eventDate);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  if (filter === 'today') {
    return ev >= today && ev < tomorrow;
  }

  if (filter === 'weekend') {
    const day = today.getDay(); // 0=Sun, 6=Sat
    const daysToSat = day === 6 ? 0 : (6 - day);
    const sat = new Date(today);
    sat.setDate(today.getDate() + daysToSat);
    const mon = new Date(sat);
    mon.setDate(sat.getDate() + 2);
    return ev >= sat && ev < mon;
  }

  if (filter === 'month') {
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    return ev >= today && ev <= endOfMonth;
  }

  return true;
}

export default function ExploreScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<'experiences' | 'events' | 'trainings'>('experiences');
  const [experiences, setExperiences] = useState<any[]>([]);
  const [trainings, setTrainings] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [attendeeCounts, setAttendeeCounts] = useState<Record<string, number>>({});
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const requestedTab = params?.tab;
    if (
      requestedTab === 'experiences' ||
      requestedTab === 'events' ||
      requestedTab === 'trainings'
    ) {
      setTab(requestedTab);
    }
  }, [params?.tab]);

  useEffect(() => {
    setLoadError(null);

    supabase.from('experiences').select('*').or('status.eq.published,status.eq.live,status.is.null')
      .then(({ data, error }) => {
        if (error) {
          console.error('Explore experiences query failed:', error);
          setLoadError(error.message);
        }
        setExperiences(data || []);
      });
    supabase.from('trainings').select('*').or('status.eq.published,status.eq.live,status.is.null')
      .then(({ data, error }) => {
        if (error) {
          console.error('Explore trainings query failed:', error);
          setLoadError(error.message);
        }
        setTrainings(data || []);
      });
    supabase.from('events').select('*').or('status.eq.published,status.eq.live,status.is.null').order('event_date', { ascending: true })
      .then(({ data, error }) => {
        if (error) {
          console.error('Explore events query failed:', error);
          setLoadError(error.message);
        }
        const evs = data || [];
        setEvents(evs);
        fetchAttendeeCounts(evs);
      });
  }, []);

  async function fetchAttendeeCounts(evs: any[]) {
    if (evs.length === 0) return;
    const { data } = await supabase
      .from('event_attendees')
      .select('event_id')
      .in('event_id', evs.map(e => e.id));
    if (!data) return;
    const counts: Record<string, number> = {};
    data.forEach((row: any) => {
      counts[row.event_id] = (counts[row.event_id] || 0) + 1;
    });
    setAttendeeCounts(counts);
  }

  const filteredEvents = events.filter(ev => matchesDateFilter(ev.event_date, dateFilter));

  const items =
    tab === 'experiences'
      ? experiences
      : tab === 'trainings'
        ? trainings
        : filteredEvents;

  const handlePress = (item: any) => {
    if (tab === 'experiences') {
      router.push({ pathname: '/details/experience', params: { id: String(item.id) } });
    } else if (tab === 'trainings') {
      router.push({ pathname: '/details/training' as any, params: { id: String(item.id) } });
    } else {
      router.push({
        pathname: '/details/event',
        params: {
          id: item.id,
          title: item.title,
          image_url: item.image_url,
          location: item.location,
          event_date: item.event_date,
          description: item.description,
        },
      });
    }
  };

  function formatEventDate(dateStr: string | null) {
    if (!dateStr) return 'Date TBA';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Explore Nepal</Text>
        <Text style={styles.headerSub}>Experiences, events and more</Text>
      </View>

      {/* Tab toggle */}
      <View style={styles.toggle}>
        <TouchableOpacity
          style={[styles.toggleBtn, tab === 'experiences' && styles.toggleActive]}
          onPress={() => setTab('experiences')}
        >
          <Text style={[styles.toggleText, tab === 'experiences' && styles.toggleTextActive]}>
            🎒 Experiences
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleBtn, tab === 'events' && styles.toggleActive]}
          onPress={() => setTab('events')}
        >
          <Text style={[styles.toggleText, tab === 'events' && styles.toggleTextActive]}>
            📅 Events
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleBtn, tab === 'trainings' && styles.toggleActive]}
          onPress={() => setTab('trainings')}
        >
          <Text style={[styles.toggleText, tab === 'trainings' && styles.toggleTextActive]}>
            🎓 Trainings
          </Text>
        </TouchableOpacity>
      </View>

      {/* Date filter chips — only when on Events */}
      {tab === 'events' && (
        <View style={styles.filterWrap}>
          <View style={styles.filterRow}>
            {DATE_FILTERS.map(f => (
              <TouchableOpacity
                key={f.key}
                style={[styles.filterChip, dateFilter === f.key && styles.filterChipActive]}
                onPress={() => setDateFilter(f.key)}
                activeOpacity={0.85}
              >
                <Text style={[styles.filterChipText, dateFilter === f.key && styles.filterChipTextActive]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Results count — events only */}
      {tab === 'events' && dateFilter !== 'all' && (
        <View style={styles.resultsRow}>
          <Ionicons name="calendar-outline" size={14} color="#aaa" />
          <Text style={styles.resultsText}>
            {filteredEvents.length === 0
              ? 'No events for this period'
              : `${filteredEvents.length} event${filteredEvents.length === 1 ? '' : 's'} found`}
          </Text>
          <TouchableOpacity onPress={() => setDateFilter('all')}>
            <Text style={styles.clearFilter}>Clear</Text>
          </TouchableOpacity>
        </View>
      )}

      {loadError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>
            Could not load published content: {loadError}
          </Text>
        </View>
      ) : null}

      {/* Cards */}
      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>

        {items.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>
              {tab === 'events' ? '📅' : tab === 'trainings' ? '🎓' : '🎒'}
            </Text>
            <Text style={styles.emptyTitle}>
              {tab === 'events' && dateFilter !== 'all'
                ? 'No events for this period'
                : `No ${tab} yet`}
            </Text>
            <Text style={styles.emptySub}>
              {tab === 'events' && dateFilter !== 'all'
                ? 'Try a different date filter'
                : 'Check back soon!'}
            </Text>
          </View>
        )}

        {items.map((item) => (
          <TouchableOpacity key={item.id} style={styles.card} onPress={() => handlePress(item)} activeOpacity={0.88}>
            <View style={styles.imageWrap}>
              <Image source={{ uri: item.image_url }} style={styles.cardImage} />
              {/* Date chip on events */}
              {tab === 'events' && item.event_date && (
                <View style={styles.datePill}>
                  <Text style={styles.datePillText}>{formatEventDate(item.event_date)}</Text>
                </View>
              )}
              {/* Price chip on experiences */}
              {(tab === 'experiences' || tab === 'trainings') && (
                <View style={styles.pricePill}>
                  <Text style={styles.pricePillText}>
                    ${item.price ?? item.price_per_person ?? '—'}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.cardBody}>
              <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>

              <View style={styles.cardMetaRow}>
                <Ionicons name="location-outline" size={13} color="#aaa" />
                <Text style={styles.cardSub} numberOfLines={1}>
                  {item.location || item.venue || 'Nepal'}
                </Text>
              </View>

              {/* Attendee count — events only */}
              {tab === 'events' && (
                <View style={styles.attendeeRow}>
                  <Ionicons name="people-outline" size={13} color={BRAND} />
                  <Text style={styles.attendeeText}>
                    {attendeeCounts[item.id]
                      ? `${attendeeCounts[item.id]} going`
                      : 'Be the first to RSVP'}
                  </Text>
                </View>
              )}

              <TouchableOpacity style={styles.actionBtn} onPress={() => handlePress(item)}>
                <Text style={styles.actionBtnText}>
                  {tab === 'experiences'
                    ? '🎒 View & Book'
                    : tab === 'trainings'
                      ? '🎓 View Training'
                      : '📅 View & RSVP'}
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}

        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa' },

  header: {
    backgroundColor: BRAND,
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerTitle: { fontSize: 22, fontWeight: '900', color: '#fff' },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 2 },

  toggle: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 4,
    backgroundColor: '#e8e8e8',
    borderRadius: 12,
    padding: 4,
  },
  toggleBtn: { flex: 1, paddingVertical: 9, alignItems: 'center', borderRadius: 10 },
  toggleActive: { backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },
  toggleText: { fontSize: 14, color: '#999', fontWeight: '600' },
  toggleTextActive: { color: BRAND, fontWeight: '700' },

  // Date filter chips
  filterWrap: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    flex: 1,
    minHeight: 40,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#e0e0e0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChipActive: {
    backgroundColor: BRAND,
    borderColor: BRAND,
  },
  filterChipText: { fontSize: 12, color: '#666', fontWeight: '700' },
  filterChipTextActive: { color: '#fff' },

  // Results row
  resultsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingBottom: 6,
  },
  resultsText: { fontSize: 12, color: '#aaa', flex: 1 },
  clearFilter: { fontSize: 12, color: BRAND, fontWeight: '700' },
  errorBanner: {
    marginHorizontal: 16,
    marginTop: 8,
    backgroundColor: '#ffe8e8',
    borderRadius: 12,
    padding: 10,
  },
  errorBannerText: { color: '#b24545', fontSize: 12, fontWeight: '700' },

  // Empty state
  emptyState: { alignItems: 'center', paddingTop: 60, paddingBottom: 40 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: '#444', marginBottom: 6 },
  emptySub: { fontSize: 14, color: '#aaa' },

  // Cards
  list: { padding: 16, gap: 16 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 2,
  },
  imageWrap: { position: 'relative' },
  cardImage: { width: '100%', height: 180, backgroundColor: '#d0f0f3' },

  datePill: {
    position: 'absolute',
    bottom: 10,
    left: 12,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  datePillText: { color: '#fff', fontSize: 12, fontWeight: '700' },

  pricePill: {
    position: 'absolute',
    bottom: 10,
    right: 12,
    backgroundColor: BRAND,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pricePillText: { color: '#fff', fontSize: 13, fontWeight: '800' },

  cardBody: { padding: 14 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#1a1a1a', marginBottom: 6 },

  cardMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 6 },
  cardSub: { fontSize: 13, color: '#aaa', flex: 1 },

  attendeeRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 10 },
  attendeeText: { fontSize: 13, color: BRAND, fontWeight: '600' },

  actionBtn: {
    backgroundColor: BRAND,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
    marginTop: 2,
  },
  actionBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
