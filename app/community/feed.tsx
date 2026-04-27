import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../../hooks/useAuth';
import { resolveCommunityWhatsappLink } from '../../lib/community-whatsapp';
import { supabase } from '../../lib/supabase';

const BRAND = '#2DC4D4';

const SAMPLE_READS = [
  {
    id: '1',
    emoji: '🍜',
    title: 'Best Momo Spots in Kathmandu 2026',
    subtitle: "From steamy street stalls to hidden gems — our guide to the city's finest dumplings",
    readTime: '3 min read',
    date: 'Apr 5, 2026',
    bg: '#fff3e0',
  },
  {
    id: '2',
    emoji: '🎉',
    title: 'Festival Season is Here',
    subtitle: "Bisket Jatra, Rato Machhindranath and more — what's happening in Nepal this month",
    readTime: '4 min read',
    date: 'Apr 1, 2026',
    bg: '#e8f5e9',
  },
  {
    id: '3',
    emoji: '☕',
    title: "Kathmandu's Coolest Cafés Right Now",
    subtitle: 'Third wave coffee, rooftop views and the best places to work remotely in the valley',
    readTime: '5 min read',
    date: 'Mar 25, 2026',
    bg: '#e3f2fd',
  },
];

const AVATAR_COLORS = ['#2DC4D4', '#f5a623', '#7ed321', '#9013fe', '#d0021b', '#4a90e2'];

export default function CommunityFeed() {
  const router = useRouter();
  const { user } = useAuth();
  const { id, name, image_url, description, emoji, category, member_count, whatsapp_link } = useLocalSearchParams();
  const [whatsappLink, setWhatsappLink] = useState(
    resolveCommunityWhatsappLink(String(name || ''), String(whatsapp_link || ''))
  );

  const [members, setMembers] = useState<any[]>([]);
  const [memberCount, setMemberCount] = useState(Number(member_count) || 0);
  const [events, setEvents] = useState<any[]>([]);
  const [leaving, setLeaving] = useState(false);
  const [aboutExpanded, setAboutExpanded] = useState(false);

  useEffect(() => {
    fetchCommunityMeta();
    fetchMembers();
    fetchEvents();
  }, [id]);

  async function fetchCommunityMeta() {
    const communityId = String(id || '');
    if (!communityId) return;
    const { data } = await supabase
      .from('communities')
      .select('whatsapp_link')
      .eq('id', communityId)
      .maybeSingle();
    if (data?.whatsapp_link) {
      setWhatsappLink(resolveCommunityWhatsappLink(String(name || ''), String(data.whatsapp_link)));
    } else {
      setWhatsappLink(resolveCommunityWhatsappLink(String(name || ''), String(whatsapp_link || '')));
    }
  }

  async function fetchMembers() {
    const { data: memberships } = await supabase
      .from('community_members')
      .select('user_id')
      .eq('community_id', id)
      .limit(8);
    if (!memberships || memberships.length === 0) return;
    setMemberCount(memberships.length);
    const userIds = memberships.map((m: any) => m.user_id);
    const { data: profiles } = await supabase
      .from('users')
      .select('id, first_name, last_name, avatar_url')
      .in('id', userIds);
    setMembers(profiles || []);
  }

  async function fetchEvents() {
    const communityId = String(id || '');
    const communityName = String(name || '');
    if (!communityId && !communityName) {
      setEvents([]);
      return;
    }

    const { data } = await supabase
      .from('events')
      .select('*')
      .or('status.eq.published,status.eq.live,status.is.null')
      .in('category', [communityId, communityName])
      .order('event_date', { ascending: true })
      .limit(3);
    setEvents(data || []);
  }

  async function handleLeave() {
    Alert.alert(
      'Leave Community',
      `Are you sure you want to leave ${name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: async () => {
            if (!user) return;
            setLeaving(true);
            await supabase
              .from('community_members')
              .delete()
              .eq('community_id', id)
              .eq('user_id', user.id);
            setLeaving(false);
            router.back();
          },
        },
      ]
    );
  }

  async function handleShare() {
    try {
      await Share.share({
        message: `Join the ${emoji} ${name} community on YourPal2Nepal! Discover Nepal experiences, events and connect with like-minded people. 🇳🇵`,
        title: `${name} — YourPal2Nepal`,
      });
    } catch {}
  }

  async function openCommunityChat() {
    const url = String(whatsappLink || '').trim();
    if (!url) return;
    try {
      const canOpen = await Linking.canOpenURL(url);
      if (!canOpen) {
        Alert.alert('Link not supported', 'Could not open this WhatsApp invite link.');
        return;
      }
      await Linking.openURL(url);
    } catch {
      Alert.alert('Could not open WhatsApp', 'Please check the invite link and try again.');
    }
  }

  function getAvatarSource(m: any) {
    if (!m?.avatar_url) return null;
    if (!m.avatar_url.startsWith('http')) return null;
    return { uri: m.avatar_url };
  }

  function getMemberInitials(m: any) {
    const f = (m.first_name || '?')[0].toUpperCase();
    const l = (m.last_name || '')[0]?.toUpperCase() || '';
    return f + l;
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 110 }}>

        {/* ── Teal Header ── */}
        <View style={styles.header}>
          <View style={styles.headerCircle1} />
          <View style={styles.headerCircle2} />

          <View style={styles.headerTop}>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={20} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.shareIconBtn} onPress={handleShare}>
              <Ionicons name="share-outline" size={20} color="#fff" />
            </TouchableOpacity>
          </View>

          {image_url
            ? <Image source={{ uri: image_url as string }} style={styles.communityAvatar} />
            : <View style={[styles.communityAvatar, styles.communityAvatarFallback]}>
                <Text style={{ fontSize: 36 }}>{emoji || '🌏'}</Text>
              </View>
          }

          <View style={styles.memberBadge}>
            <Text style={styles.memberBadgeText}>✓ Member</Text>
          </View>

          <Text style={styles.communityName}>{emoji} {name}</Text>

          {/* Members strip */}
          <View style={styles.membersRow}>
            <View style={styles.avatarStrip}>
              {members.slice(0, 5).map((m, i) => {
                const src = getAvatarSource(m);
                return (
                  <View
                    key={m.id}
                    style={[
                      styles.avatarCircle,
                      { marginLeft: i === 0 ? 0 : -8, zIndex: 10 - i, backgroundColor: AVATAR_COLORS[i % AVATAR_COLORS.length] },
                    ]}
                  >
                    {src
                      ? <Image source={src} style={styles.avatarImg} />
                      : <Text style={styles.avatarInitials}>{getMemberInitials(m)}</Text>
                    }
                  </View>
                );
              })}
              {memberCount > 5 && (
                <View style={[styles.avatarCircle, { marginLeft: -8, backgroundColor: 'rgba(255,255,255,0.25)', zIndex: 0 }]}>
                  <Text style={styles.avatarMore}>+{memberCount - 5}</Text>
                </View>
              )}
            </View>
            <Text style={styles.memberCountText}>
              {memberCount === 0 ? 'Be the first member!' : `${memberCount} member${memberCount === 1 ? '' : 's'}`}
            </Text>
          </View>
        </View>

        {/* ── Community Reads ── */}
        <View style={styles.section}>
          <View style={styles.readsHeader}>
            <Text style={styles.sectionTitle}>📖 Community Reads</Text>
            <View style={styles.biweeklyBadge}>
              <Text style={styles.biweeklyText}>Bi-weekly</Text>
            </View>
          </View>
          <Text style={styles.readsSub}>Curated stories, tips and guides from your community</Text>

          {SAMPLE_READS.map((read, index) => (
            <TouchableOpacity
              key={read.id}
              style={[styles.readCard, index === SAMPLE_READS.length - 1 && { borderBottomWidth: 0 }]}
              activeOpacity={0.8}
              onPress={() => Alert.alert('Coming soon 🚀', 'Full articles are coming in the next update! We post new reads every two weeks.')}
            >
              <View style={[styles.readEmojiBg, { backgroundColor: read.bg }]}>
                <Text style={styles.readEmoji}>{read.emoji}</Text>
              </View>
              <View style={styles.readBody}>
                <Text style={styles.readTitle} numberOfLines={2}>{read.title}</Text>
                <Text style={styles.readSubtitle} numberOfLines={2}>{read.subtitle}</Text>
                <View style={styles.readMeta}>
                  <Text style={styles.readMetaText}>{read.readTime}</Text>
                  <Text style={styles.readMetaDot}>·</Text>
                  <Text style={styles.readMetaText}>{read.date}</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#ccc" />
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Upcoming Events ── */}
        {events.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📅 Upcoming Events</Text>
            {events.map((ev, index) => {
              const d = ev.event_date ? new Date(ev.event_date) : null;
              const dateStr = d
                ? d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
                : null;
              return (
                <TouchableOpacity
                  key={ev.id}
                  style={[styles.eventCard, index === events.length - 1 && { borderBottomWidth: 0 }]}
                  activeOpacity={0.85}
                  onPress={() =>
                    router.push({
                      pathname: '/details/event',
                      params: {
                        id: ev.id,
                        title: ev.title,
                        image_url: ev.image_url,
                        location: ev.location,
                        event_date: ev.event_date,
                        description: ev.description,
                      },
                    })
                  }
                >
                  {ev.image_url
                    ? <Image source={{ uri: ev.image_url }} style={styles.eventImage} />
                    : <View style={[styles.eventImage, styles.eventImageFallback]}>
                        <Text style={{ fontSize: 22 }}>📅</Text>
                      </View>
                  }
                  <View style={styles.eventInfo}>
                    <Text style={styles.eventTitle} numberOfLines={2}>{ev.title}</Text>
                    {dateStr && <Text style={styles.eventDate}>📅 {dateStr}</Text>}
                    {ev.location && <Text style={styles.eventLocation}>📍 {ev.location}</Text>}
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#ccc" />
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* ── WhatsApp ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💬 Community Chat</Text>
          <TouchableOpacity style={styles.whatsappCard} onPress={() => void openCommunityChat()}>
            <View style={styles.whatsappIcon}>
              <Text style={{ fontSize: 24 }}>💬</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.whatsappTitle}>WhatsApp Group</Text>
              <Text style={styles.whatsappSub}>
                {whatsappLink ? 'Tap to open the invite link' : 'Coming soon — invite link not added yet'}
              </Text>
            </View>
            <View style={styles.soonBadge}>
              <Text style={styles.soonText}>{whatsappLink ? 'Open' : 'Soon'}</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* ── About ── */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.aboutToggle}
            onPress={() => setAboutExpanded(v => !v)}
            activeOpacity={0.7}
          >
            <Text style={styles.sectionTitle}>ℹ️ About this community</Text>
            <Ionicons name={aboutExpanded ? 'chevron-up' : 'chevron-down'} size={18} color="#aaa" />
          </TouchableOpacity>
          {aboutExpanded && (
            <Text style={styles.description}>
              {description || 'A vibrant community of Nepal lovers from around the world. Join us to share experiences, get travel tips, attend events, and connect with like-minded people.'}
            </Text>
          )}
        </View>

      </ScrollView>

      {/* ── Footer ── */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
          <Ionicons name="share-outline" size={20} color={BRAND} />
          <Text style={styles.shareBtnText}>Share</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.leaveBtn} onPress={handleLeave} disabled={leaving}>
          {leaving
            ? <ActivityIndicator color="#aaa" />
            : <Text style={styles.leaveBtnText}>Leave Community</Text>
          }
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Header
  header: {
    backgroundColor: BRAND,
    paddingTop: 56,
    paddingBottom: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
    overflow: 'hidden',
  },
  headerCircle1: {
    position: 'absolute', top: -60, right: -60,
    width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  headerCircle2: {
    position: 'absolute', bottom: -40, left: -40,
    width: 150, height: 150, borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 16,
  },
  backBtn: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 20,
    padding: 8,
  },
  shareIconBtn: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 20,
    padding: 8,
  },
  communityAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.6)',
    marginBottom: 10,
  },
  communityAvatarFallback: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 8,
  },
  memberBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  communityName: {
    fontSize: 22,
    fontWeight: '900',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 16,
  },
  membersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatarStrip: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImg: { width: 28, height: 28, borderRadius: 14 },
  avatarInitials: { color: '#fff', fontWeight: '800', fontSize: 11 },
  avatarMore: { color: '#fff', fontWeight: '700', fontSize: 10 },
  memberCountText: { fontSize: 13, fontWeight: '700', color: 'rgba(255,255,255,0.9)' },

  // Sections
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 18,
    padding: 18,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1a1a1a',
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    color: '#555',
    lineHeight: 22,
    marginTop: 10,
  },

  // Reads
  readsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 2,
  },
  biweeklyBadge: {
    backgroundColor: '#fff3e0',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  biweeklyText: { fontSize: 11, color: '#f5a623', fontWeight: '700' },
  readsSub: { fontSize: 13, color: '#aaa', marginBottom: 14 },
  readCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  readEmojiBg: {
    width: 54,
    height: 54,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  readEmoji: { fontSize: 28 },
  readBody: { flex: 1 },
  readTitle: { fontSize: 14, fontWeight: '700', color: '#1a1a1a', marginBottom: 3 },
  readSubtitle: { fontSize: 12, color: '#888', lineHeight: 17, marginBottom: 5 },
  readMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  readMetaText: { fontSize: 11, color: '#bbb' },
  readMetaDot: { fontSize: 11, color: '#bbb' },

  // Events
  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  eventImage: { width: 58, height: 58, borderRadius: 12 },
  eventImageFallback: {
    backgroundColor: '#e8f9fb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventInfo: { flex: 1 },
  eventTitle: { fontSize: 13, fontWeight: '700', color: '#1a1a1a', marginBottom: 3 },
  eventDate: { fontSize: 12, color: BRAND, marginBottom: 2 },
  eventLocation: { fontSize: 12, color: '#aaa' },

  // WhatsApp
  whatsappCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#eee',
  },
  whatsappIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#e8f9f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  whatsappTitle: { fontSize: 14, fontWeight: '700', color: '#222', marginBottom: 2 },
  whatsappSub: { fontSize: 12, color: '#aaa' },
  soonBadge: {
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  soonText: { fontSize: 11, color: '#aaa', fontWeight: '700' },

  // About toggle
  aboutToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  // Footer
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    gap: 10,
    padding: 16,
    paddingBottom: 28,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: BRAND,
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  shareBtnText: { color: BRAND, fontWeight: '700', fontSize: 14 },
  leaveBtn: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  leaveBtnText: { color: '#999', fontWeight: '700', fontSize: 14 },
});
