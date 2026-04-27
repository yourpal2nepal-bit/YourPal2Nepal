import { Tabs, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LoadingScreen } from '../../components/loading-screen';
import { useAuth } from '../../hooks/useAuth';
import { SUPABASE_URL, supabase } from '../../lib/supabase';

const BRAND = '#2DC4D4';
const BG = '#f5f7fa';

function getGreeting(firstName: string) {
  const hour = new Date().getHours();
  const time = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  return firstName ? `${time}, ${firstName} 👋` : `${time} 👋`;
}

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [events, setEvents] = useState<any[]>([]);
  const [experiences, setExperiences] = useState<any[]>([]);
  const [trainings, setTrainings] = useState<any[]>([]);
  const [communities, setCommunities] = useState<any[]>([]);
  const [firstName, setFirstName] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [noDataHint, setNoDataHint] = useState<string | null>(null);

  useEffect(() => {
    fetchAll();
    if (user) fetchProfile();
  }, [user]);

  async function fetchProfile() {
    const { data } = await supabase
      .from('users')
      .select('first_name')
      .eq('id', user.id)
      .single();
    if (data?.first_name) setFirstName(data.first_name);
  }

  async function fetchAll() {
    setLoadError(null);
    setNoDataHint(null);
    const [
      { data: evt, error: eventsError },
      { data: exp, error: experiencesError },
      { data: trn, error: trainingsError },
      { data: com, error: communitiesError },
    ] = await Promise.all([
      supabase.from('events').select('*').or('status.eq.published,status.eq.live,status.is.null').limit(6),
      supabase.from('experiences').select('*').or('status.eq.published,status.eq.live,status.is.null').limit(6),
      supabase.from('trainings').select('*').or('status.eq.published,status.eq.live,status.is.null').limit(6),
      supabase.from('communities').select('*').or('status.eq.published,status.eq.live,status.is.null').limit(6),
    ]);

    const firstError = eventsError || experiencesError || trainingsError || communitiesError;
    if (firstError) {
      console.error('Home published-content query failed:', {
        eventsError,
        experiencesError,
        trainingsError,
        communitiesError,
      });
      setLoadError(firstError.message);
    }

    setEvents(evt || []);
    setExperiences(exp || []);
    setTrainings(trn || []);
    setCommunities(com || []);

    const evtCount = evt?.length || 0;
    const expCount = exp?.length || 0;
    const trnCount = trn?.length || 0;
    const comCount = com?.length || 0;
    if (!firstError && evtCount === 0 && expCount === 0 && trnCount === 0 && comCount === 0) {
      setNoDataHint(
        `No rows returned from ${SUPABASE_URL}. Check table names are exactly public.events/public.experiences/public.trainings/public.communities and rows are status='published'.`
      );
    }

    setLoading(false);
  }

  if (loading) return (
    <>
      <Tabs.Screen options={{ tabBarStyle: { display: 'none' } }} />
      <LoadingScreen />
    </>
  );

  const featured = experiences[0];

  return (
    <>
    <Tabs.Screen options={{ tabBarStyle: { backgroundColor: '#fff', borderTopColor: '#eee' } }} />
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 48 }} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="light-content" />

      {/* ── Header ── */}

      <View style={styles.header}>
        <View style={styles.headerCircle1} />
        <View style={styles.headerCircle2} />
        <Text style={styles.greeting}>{getGreeting(firstName)}</Text>
        <Text style={styles.tagline}>Your Pal 2 Nepal 🇳🇵</Text>
        <Text style={styles.taglineSub}>Discover experiences, events & community</Text>
      </View>

      {/* ── Featured Experience ── */}
      {featured && (
        <View style={styles.featuredWrap}>
          <Text style={styles.featuredLabel}>⭐ FEATURED</Text>
          <TouchableOpacity
            style={styles.featuredCard}
            onPress={() => router.push({ pathname: '/details/experience', params: { id: featured.id } })}
            activeOpacity={0.92}
          >
            <Image source={{ uri: featured.image_url }} style={styles.featuredImage} />
            <View style={styles.featuredOverlay} />
            <View style={styles.featuredContent}>
              <Text style={styles.featuredTitle} numberOfLines={2}>{featured.title}</Text>
              {featured.location && (
                <Text style={styles.featuredLocation}>📍 {featured.location}</Text>
              )}
            </View>
            {(featured.price ?? featured.price_per_person) != null && (
              <View style={styles.pricePill}>
                <Text style={styles.pricePillText}>${featured.price ?? featured.price_per_person} / person</Text>
              </View>
            )}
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

      {noDataHint ? (
        <View style={styles.infoBanner}>
          <Text style={styles.infoBannerText}>{noDataHint}</Text>
        </View>
      ) : null}

      {/* ── Experiences ── */}
      <Section
          title="✨ Experiences"
          onSeeAll={() => router.push({ pathname: '/(tabs)/explore', params: { tab: 'experiences' } })}
        >
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rowPad}>
            {experiences.slice(1).map(item => (
              <TouchableOpacity
                key={item.id}
                style={styles.card}
                onPress={() => router.push({ pathname: '/details/experience', params: { id: item.id } })}
                activeOpacity={0.88}
              >
                <View style={styles.cardImageWrap}>
                  {item.image_url
                    ? <Image source={{ uri: item.image_url }} style={styles.cardImage} />
                    : <View style={[styles.cardImage, styles.placeholder]} />}
                  {(item.price ?? item.price_per_person) != null && (
                    <View style={styles.cardPricePill}>
                      <Text style={styles.cardPriceText}>${item.price ?? item.price_per_person}</Text>
                    </View>
                  )}
                </View>
                <View style={styles.cardBody}>
                  <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
                  {item.location && <Text style={styles.cardMeta} numberOfLines={1}>📍 {item.location}</Text>}
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Section>

        {/* ── Trainings ── */}
        <Section
          title="🎓 Trainings"
          onSeeAll={() => router.push({ pathname: '/(tabs)/explore', params: { tab: 'trainings' } })}
        >
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rowPad}>
            {trainings.map(item => (
              <TouchableOpacity
                key={item.id}
                style={styles.card}
                onPress={() => router.push({ pathname: '/details/training' as any, params: { id: item.id } })}
                activeOpacity={0.88}
              >
                <View style={styles.cardImageWrap}>
                  {item.image_url
                    ? <Image source={{ uri: item.image_url }} style={styles.cardImage} />
                    : <View style={[styles.cardImage, styles.placeholder]} />}
                  {(item.price ?? item.price_per_person) != null && (
                    <View style={styles.cardPricePill}>
                      <Text style={styles.cardPriceText}>${item.price ?? item.price_per_person}</Text>
                    </View>
                  )}
                </View>
                <View style={styles.cardBody}>
                  <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
                  {item.location && <Text style={styles.cardMeta} numberOfLines={1}>📍 {item.location}</Text>}
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Section>

        {/* ── Events ── */}
        <Section
          title="📅 Upcoming Events"
          onSeeAll={() => router.push({ pathname: '/(tabs)/explore', params: { tab: 'events' } })}
        >
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rowPad}>
            {events.map(item => {
              const d = item.event_date ? new Date(item.event_date) : null;
              const dateStr = d ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : null;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={styles.card}
                  onPress={() => router.push({ pathname: '/details/event', params: { id: item.id, title: item.title, image_url: item.image_url, location: item.location, event_date: item.event_date, description: item.description } })}
                  activeOpacity={0.88}
                >
                  <View style={styles.cardImageWrap}>
                    {item.image_url
                      ? <Image source={{ uri: item.image_url }} style={styles.cardImage} />
                      : <View style={[styles.cardImage, styles.placeholder]} />}
                    {dateStr && (
                      <View style={styles.datePill}>
                        <Text style={styles.datePillText}>{dateStr}</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.cardBody}>
                    <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
                    {item.location && <Text style={styles.cardMeta} numberOfLines={1}>📍 {item.location}</Text>}
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </Section>

        {/* ── Communities ── */}
        <Section
          title="🤝 Communities"
          onSeeAll={() => router.push('/(tabs)/community')}
        >
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rowPad}>
            {communities.map(item => (
              <TouchableOpacity
                key={item.id}
                style={styles.communityCard}
                onPress={() => router.push({
                  pathname: '/details/community',
                  params: { id: item.id, name: item.name, image_url: item.image_url, description: item.description, emoji: item.emoji, category: item.category, member_count: item.member_count },
                })}
                activeOpacity={0.88}
              >
                {item.image_url
                  ? <Image source={{ uri: item.image_url }} style={styles.communityImage} />
                  : <View style={[styles.communityImage, styles.communityPlaceholder]}>
                      <Text style={{ fontSize: 28 }}>{item.emoji || '🌏'}</Text>
                    </View>
                }
                <Text style={styles.communityName} numberOfLines={2}>{item.emoji} {item.name}</Text>
                {item.member_count > 0 && (
                  <Text style={styles.communityMeta}>{item.member_count} members</Text>
                )}
                {item.category && (
                  <View style={styles.communityTag}>
                    <Text style={styles.communityTagText}>{item.category}</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Section>
    </ScrollView>
    </>
  );
}

function Section({ title, onSeeAll, children }: { title: string; onSeeAll: () => void; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <TouchableOpacity onPress={onSeeAll} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={styles.seeAll}>See all →</Text>
        </TouchableOpacity>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },

  // Header
  header: {
    backgroundColor: BRAND,
    paddingTop: 64,
    paddingBottom: 32,
    paddingHorizontal: 22,
    overflow: 'hidden',
  },
  headerCircle1: {
    position: 'absolute', top: -50, right: -50,
    width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  headerCircle2: {
    position: 'absolute', bottom: -30, right: 60,
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  greeting: { fontSize: 26, fontWeight: '800', color: '#fff', marginBottom: 4 },
  tagline: { fontSize: 16, fontWeight: '700', color: 'rgba(255,255,255,0.95)', marginBottom: 4 },
  taglineSub: { fontSize: 13, color: 'rgba(255,255,255,0.72)' },

  // Featured
  featuredWrap: { paddingHorizontal: 16, marginTop: 24 },
  errorBanner: {
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: '#ffe8e8',
    borderRadius: 12,
    padding: 12,
  },
  errorBannerText: {
    color: '#b24545',
    fontSize: 12,
    fontWeight: '700',
  },
  infoBanner: {
    marginHorizontal: 16,
    marginTop: 10,
    backgroundColor: '#eef9ff',
    borderRadius: 12,
    padding: 12,
  },
  infoBannerText: {
    color: '#2b6d8d',
    fontSize: 12,
    fontWeight: '700',
  },
  featuredLabel: {
    fontSize: 11, fontWeight: '800', color: '#f5a623',
    letterSpacing: 1, marginBottom: 10,
  },
  featuredCard: {
    borderRadius: 20, overflow: 'hidden',
    height: 220,
    shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 10, shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  featuredImage: { width: '100%', height: '100%', position: 'absolute' },
  featuredOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.38)',
  },
  featuredContent: {
    position: 'absolute', bottom: 16, left: 16, right: 80,
  },
  featuredTitle: { fontSize: 20, fontWeight: '800', color: '#fff', marginBottom: 4 },
  featuredLocation: { fontSize: 13, color: 'rgba(255,255,255,0.85)' },
  pricePill: {
    position: 'absolute', bottom: 16, right: 16,
    backgroundColor: BRAND, borderRadius: 12,
    paddingHorizontal: 10, paddingVertical: 6,
  },
  pricePillText: { color: '#fff', fontWeight: '800', fontSize: 13 },

  // Section
  section: { marginTop: 28 },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, marginBottom: 14,
  },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#1a1a1a' },
  seeAll: { fontSize: 13, color: BRAND, fontWeight: '700' },
  rowPad: { paddingLeft: 16, paddingRight: 6 },

  // Experience / Event cards
  card: {
    width: 185,
    marginRight: 12,
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardImageWrap: { position: 'relative' },
  cardImage: { width: '100%', height: 130 },
  placeholder: { backgroundColor: '#ddf4f6', justifyContent: 'center', alignItems: 'center' },
  cardPricePill: {
    position: 'absolute', bottom: 8, left: 8,
    backgroundColor: BRAND, borderRadius: 10,
    paddingHorizontal: 8, paddingVertical: 4,
  },
  cardPriceText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  datePill: {
    position: 'absolute', bottom: 8, left: 8,
    backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 10,
    paddingHorizontal: 8, paddingVertical: 4,
  },
  datePillText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  cardBody: { padding: 10 },
  cardTitle: { fontSize: 13, fontWeight: '700', color: '#1a1a1a', marginBottom: 3 },
  cardMeta: { fontSize: 11, color: '#999' },

  // Community cards
  communityCard: {
    width: 140,
    marginRight: 12,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  communityImage: { width: 64, height: 64, borderRadius: 32, marginBottom: 8 },
  communityPlaceholder: {
    backgroundColor: '#e8f9fb',
    justifyContent: 'center', alignItems: 'center',
  },
  communityName: { fontSize: 12, fontWeight: '700', color: '#1a1a1a', textAlign: 'center', marginBottom: 2 },
  communityMeta: { fontSize: 11, color: '#aaa', marginBottom: 6 },
  communityTag: {
    backgroundColor: '#e8f9fb', borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  communityTagText: { fontSize: 10, color: BRAND, fontWeight: '700', textTransform: 'capitalize' },
});
