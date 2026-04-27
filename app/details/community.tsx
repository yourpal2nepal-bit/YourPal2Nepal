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
import { trackCommunityJoinClick } from '../../lib/community-analytics';
import { resolveCommunityWhatsappLink } from '../../lib/community-whatsapp';
import { supabase } from '../../lib/supabase';

const BRAND = '#2DC4D4';

// Sample reads — will come from admin dashboard later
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
    subtitle: 'Bisket Jatra, Rato Machhindranath and more — what\'s happening in Nepal this month',
    readTime: '4 min read',
    date: 'Apr 1, 2026',
    bg: '#e8f5e9',
  },
  {
    id: '3',
    emoji: '☕',
    title: 'Kathmandu\'s Coolest Cafés Right Now',
    subtitle: 'Third wave coffee, rooftop views and the best places to work remotely in the valley',
    readTime: '5 min read',
    date: 'Mar 25, 2026',
    bg: '#e3f2fd',
  },
];

export default function CommunityDetail() {
  const router = useRouter();
  const { user } = useAuth();
  const { id, name, image_url, description, emoji, category, member_count, whatsapp_link } = useLocalSearchParams();
  const [whatsappLink, setWhatsappLink] = useState(
    resolveCommunityWhatsappLink(String(name || ''), String(whatsapp_link || ''))
  );

  const [joined, setJoined] = useState(false);
  const [memberCount, setMemberCount] = useState(Number(member_count) || 0);
  const [members, setMembers] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [founder, setFounder] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [aboutExpanded, setAboutExpanded] = useState(false);

  useEffect(() => {
    if (!id) { setCheckingStatus(false); return; }
    fetchCommunityMeta();
    fetchMembers();
    fetchEvents();
    fetchFounder();

    if (user) {
      supabase
        .from('community_members')
        .select('id')
        .eq('community_id', id)
        .eq('user_id', user.id)
        .maybeSingle()
        .then(({ data }) => {
          setJoined(!!data);
          setCheckingStatus(false);
        });
    } else {
      setCheckingStatus(false);
    }
  }, [id, user]);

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

  async function fetchFounder() {
    const { data } = await supabase
      .from('users')
      .select('first_name, avatar_url')
      .ilike('username', '%pree%')
      .maybeSingle();
    setFounder(data);
  }

  async function fetchMembers() {
    const { data: memberships } = await supabase
      .from('community_members')
      .select('user_id')
      .eq('community_id', id)
      .limit(6);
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
      .limit(2);
    setEvents(data || []);
  }

  async function handleJoinToggle() {
    if (!user) {
      Alert.alert('Sign in required', 'Please sign in to join this community.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign In', onPress: () => router.push('/(tabs)/me' as any) },
      ]);
      return;
    }
    setLoading(true);
    if (joined) {
      await supabase.from('community_members').delete()
        .eq('community_id', id).eq('user_id', user.id);
      setJoined(false);
      setMemberCount(c => Math.max(0, c - 1));
      setLoading(false);
      router.replace('/(tabs)/community');
    } else {
      await trackCommunityJoinClick({
        communityId: String(id),
        userId: user.id,
        source: 'community_detail',
        whatsappLink,
      });
      await supabase.from('community_members').insert({ community_id: id, user_id: user.id });
      setLoading(false);
      await openCommunityChat();
      // Push to the feed page — keeps the back stack intact
      router.push({
        pathname: '/details/community-feed' as any,
        params: { id, name, image_url, description, emoji, category, member_count, whatsapp_link: whatsappLink },
      });
    }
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

  async function handleShare() {
    try {
      await Share.share({
        message: `Join the ${emoji} ${name} community on YourPal2Nepal! Discover Nepal experiences, events and connect with like-minded people. 🇳🇵`,
        title: `${name} — YourPal2Nepal`,
      });
    } catch {}
  }

  function getMemberInitials(m: any) {
    const f = (m.first_name || '?')[0].toUpperCase();
    const l = (m.last_name || '')[0]?.toUpperCase() || '';
    return f + l;
  }

  function getAvatarSource(m: any) {
    if (!m?.avatar_url) return null;
    if (!m.avatar_url.startsWith('http')) return null; // skip local filenames
    return { uri: m.avatar_url };
  }

  const AVATAR_COLORS = ['#2DC4D4', '#f5a623', '#7ed321', '#9013fe', '#d0021b', '#4a90e2'];

  const MembersStrip = () => (
    <View style={styles.membersRow}>
      <View style={styles.avatarStrip}>
        {members.slice(0, 5).map((m, i) => {
          const src = getAvatarSource(m);
          return (
            <View key={m.id} style={[styles.avatarCircle, { marginLeft: i === 0 ? 0 : -10, zIndex: 10 - i, backgroundColor: AVATAR_COLORS[i % AVATAR_COLORS.length] }]}>
              {src ? <Image source={src} style={styles.avatarImg} /> : <Text style={styles.avatarInitials}>{getMemberInitials(m)}</Text>}
            </View>
          );
        })}
        {memberCount > 5 && (
          <View style={[styles.avatarCircle, { marginLeft: -10, backgroundColor: '#eee', zIndex: 0 }]}>
            <Text style={styles.avatarMore}>+{memberCount - 5}</Text>
          </View>
        )}
      </View>
      <Text style={styles.memberCountText}>
        {memberCount === 0 ? 'Be the first member!' : `${memberCount} member${memberCount === 1 ? '' : 's'}`}
      </Text>
    </View>
  );

  // ─────────────────────────────────────────
  // JOINED VIEW
  // ─────────────────────────────────────────
  if (!checkingStatus && joined) {
    return (
      <View style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 110 }}>

          {/* Compact header */}
          <View style={styles.compactHero}>
            <Image source={{ uri: image_url as string }} style={styles.compactHeroImage} />
            <View style={styles.heroOverlay} />
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={20} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
              <Ionicons name="share-outline" size={20} color="#fff" />
            </TouchableOpacity>
            <View style={styles.compactHeroContent}>
              <View style={styles.memberActiveBadge}>
                <Text style={styles.memberActiveBadgeText}>✓ Member</Text>
              </View>
              <Text style={styles.compactHeroTitle}>{emoji} {name}</Text>
            </View>
          </View>

          {/* Members strip */}
          <View style={styles.membersCardCompact}>
            <MembersStrip />
          </View>

          {/* ── Reads feed ── */}
          <View style={styles.sectionPad}>
            <View style={styles.readsHeader}>
              <Text style={styles.sectionTitle}>📖 Community Reads</Text>
              <View style={styles.biweeklyBadge}>
                <Text style={styles.biweeklyText}>Bi-weekly</Text>
              </View>
            </View>
            <Text style={styles.readsSub}>Curated stories, tips and guides from your community</Text>

            {SAMPLE_READS.map(read => (
              <TouchableOpacity key={read.id} style={styles.readCard} activeOpacity={0.85}
                onPress={() => Alert.alert('Coming soon', 'Full articles coming in the next update!')}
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

          {/* Upcoming Events */}
          {events.length > 0 && (
            <View style={styles.sectionPad}>
              <Text style={styles.sectionTitle}>📅 Upcoming Events</Text>
              {events.map(ev => {
                const d = ev.event_date ? new Date(ev.event_date) : null;
                const dateStr = d ? d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : null;
                return (
                  <TouchableOpacity key={ev.id} style={styles.eventCard} activeOpacity={0.85}
                    onPress={() => router.push({ pathname: '/details/event', params: { id: ev.id, title: ev.title, image_url: ev.image_url, location: ev.location, event_date: ev.event_date, description: ev.description } })}
                  >
                    {ev.image_url
                      ? <Image source={{ uri: ev.image_url }} style={styles.eventImage} />
                      : <View style={[styles.eventImage, { backgroundColor: '#e8f9fb', alignItems: 'center', justifyContent: 'center' }]}><Text style={{ fontSize: 22 }}>📅</Text></View>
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

          {/* Collapsible About */}
          <View style={styles.sectionPad}>
            <TouchableOpacity style={styles.aboutToggle} onPress={() => setAboutExpanded(v => !v)}>
              <Text style={styles.sectionTitle}>About this community</Text>
              <Ionicons name={aboutExpanded ? 'chevron-up' : 'chevron-down'} size={18} color="#aaa" />
            </TouchableOpacity>
            {aboutExpanded && (
              <Text style={[styles.description, { marginTop: 10 }]}>
                {description || 'A vibrant community of Nepal lovers from around the world.'}
              </Text>
            )}
          </View>

          {/* WhatsApp */}
          <View style={styles.sectionPad}>
            <Text style={styles.sectionTitle}>Community Chat</Text>
            <TouchableOpacity style={styles.whatsappCard} onPress={() => void openCommunityChat()}>
              <View style={styles.whatsappIcon}><Text style={{ fontSize: 22 }}>💬</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.whatsappTitle}>WhatsApp Group</Text>
                <Text style={styles.whatsappSub}>
                  {whatsappLink ? 'Tap to open the invite link' : 'Coming soon — invite link not added yet'}
                </Text>
              </View>
              <View style={styles.soonBadge}><Text style={styles.soonText}>{whatsappLink ? 'Open' : 'Soon'}</Text></View>
            </TouchableOpacity>
          </View>

        </ScrollView>

        {/* Footer — share + leave */}
        <View style={styles.footer}>
          <TouchableOpacity style={styles.shareFooterBtn} onPress={handleShare}>
            <Ionicons name="share-outline" size={20} color={BRAND} />
            <Text style={styles.shareFooterText}>Share</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.leaveBtn} onPress={handleJoinToggle} disabled={loading}>
            {loading
              ? <ActivityIndicator color="#aaa" />
              : <Text style={styles.leaveBtnText}>Leave Community</Text>
            }
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ─────────────────────────────────────────
  // NOT JOINED VIEW
  // ─────────────────────────────────────────
  return (
    <View style={{ flex: 1, backgroundColor: '#f5f7fa' }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 110 }}>

        {/* Hero */}
        <View style={styles.heroWrap}>
          <Image source={{ uri: image_url as string }} style={styles.heroImage} />
          <View style={styles.heroOverlay} />
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={20} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
            <Ionicons name="share-outline" size={20} color="#fff" />
          </TouchableOpacity>
          <View style={styles.heroContent}>
            <View style={styles.categoryPill}>
              <Text style={styles.categoryPillText}>{category || 'Community'}</Text>
            </View>
            <Text style={styles.heroTitle}>{emoji} {name}</Text>
          </View>
        </View>

        {/* Members + Join */}
        <View style={styles.membersCard}>
          <MembersStrip />
          <TouchableOpacity
            style={[styles.joinBtn, (loading || checkingStatus) && { opacity: 0.7 }]}
            onPress={handleJoinToggle}
            disabled={loading || checkingStatus}
          >
            {loading || checkingStatus
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.joinText}>Join Community — It&apos;s Free!</Text>
            }
          </TouchableOpacity>
        </View>

        {/* About */}
        <View style={styles.sectionPad}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.description}>
            {description || 'A vibrant community of Nepal lovers from around the world. Join us to share experiences, get travel tips, attend events, and connect with like-minded people.'}
          </Text>
        </View>

        {/* Reads teaser */}
        <View style={styles.sectionPad}>
          <View style={styles.readsHeader}>
            <Text style={styles.sectionTitle}>📖 Community Reads</Text>
            <View style={styles.biweeklyBadge}>
              <Text style={styles.biweeklyText}>Bi-weekly</Text>
            </View>
          </View>
          <Text style={styles.readsSub}>Join to unlock curated stories, tips and guides</Text>
          <View style={styles.readsTeaser}>
            {SAMPLE_READS.slice(0, 2).map(read => (
              <View key={read.id} style={[styles.readCard, { opacity: 0.45 }]} pointerEvents="none">
                <View style={[styles.readEmojiBg, { backgroundColor: read.bg }]}>
                  <Text style={styles.readEmoji}>{read.emoji}</Text>
                </View>
                <View style={styles.readBody}>
                  <Text style={styles.readTitle} numberOfLines={1}>{read.title}</Text>
                  <Text style={styles.readMetaText}>{read.readTime} · {read.date}</Text>
                </View>
                <Ionicons name="lock-closed-outline" size={16} color="#ccc" />
              </View>
            ))}
            <View style={styles.teaserOverlay}>
              <Text style={styles.teaserText}>Join to read</Text>
            </View>
          </View>
        </View>

        {/* Upcoming Events */}
        {events.length > 0 && (
          <View style={styles.sectionPad}>
            <Text style={styles.sectionTitle}>📅 Upcoming Events</Text>
            {events.map(ev => {
              const d = ev.event_date ? new Date(ev.event_date) : null;
              const dateStr = d ? d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : null;
              return (
                <TouchableOpacity key={ev.id} style={styles.eventCard} activeOpacity={0.85}
                  onPress={() => router.push({ pathname: '/details/event', params: { id: ev.id, title: ev.title, image_url: ev.image_url, location: ev.location, event_date: ev.event_date, description: ev.description } })}
                >
                  {ev.image_url
                    ? <Image source={{ uri: ev.image_url }} style={styles.eventImage} />
                    : <View style={[styles.eventImage, { backgroundColor: '#e8f9fb', alignItems: 'center', justifyContent: 'center' }]}><Text style={{ fontSize: 22 }}>📅</Text></View>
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

        {/* Pinned welcome — Pree */}
        <View style={styles.sectionPad}>
          <Text style={styles.sectionTitle}>A note from your Pal</Text>
          <View style={styles.pinnedCard}>
            <View style={styles.pinnedHeader}>
              {getAvatarSource(founder)
                ? <Image source={getAvatarSource(founder)!} style={styles.pinnedPhoto} />
                : <View style={styles.pinnedAvatar}><Text style={styles.pinnedAvatarText}>P</Text></View>
              }
              <View style={{ flex: 1 }}>
                <Text style={styles.pinnedName}>Pree</Text>
                <Text style={styles.pinnedRole}>Your Pal, YourPal2Nepal 🇳🇵</Text>
              </View>
              <View style={styles.pinnedBadge}><Text style={styles.pinnedBadgeText}>📌 Pinned</Text></View>
            </View>
            <Text style={styles.pinnedText}>
              {`Hey! So glad you found the ${name} community 🇳🇵\n\nThis is a space for everyone who loves Nepal — whether you're a traveller, expat, local or just curious. Share tips, ask questions, find your next experience.\n\nCan't wait to connect with you here! 🙌`}
            </Text>
          </View>
        </View>

        {/* What You Get */}
        <View style={styles.sectionPad}>
          <Text style={styles.sectionTitle}>What You Get</Text>
          <View style={styles.benefitsList}>
            {[
              { icon: '🎟️', text: 'Access to exclusive Nepal events' },
              { icon: '🤝', text: 'Connect with locals and travellers' },
              { icon: '📖', text: 'Bi-weekly community reads & guides' },
              { icon: '🗓️', text: 'Monthly virtual and in-person meetups' },
            ].map(item => (
              <View key={item.text} style={styles.benefitItem}>
                <Text style={styles.benefitIcon}>{item.icon}</Text>
                <Text style={styles.benefitText}>{item.text}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* WhatsApp */}
        <View style={styles.sectionPad}>
          <Text style={styles.sectionTitle}>Community Chat</Text>
          <TouchableOpacity style={styles.whatsappCard} onPress={() => void openCommunityChat()}>
            <View style={styles.whatsappIcon}><Text style={{ fontSize: 22 }}>💬</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.whatsappTitle}>WhatsApp Group</Text>
              <Text style={styles.whatsappSub}>
                {whatsappLink ? 'Tap to open the invite link' : 'Coming soon — invite link not added yet'}
              </Text>
            </View>
            <View style={styles.soonBadge}><Text style={styles.soonText}>{whatsappLink ? 'Open' : 'Soon'}</Text></View>
          </TouchableOpacity>
        </View>

      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.shareFooterBtn} onPress={handleShare}>
          <Ionicons name="share-outline" size={20} color={BRAND} />
          <Text style={styles.shareFooterText}>Share</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.joinFooterBtn, (loading || checkingStatus) && { opacity: 0.7 }]}
          onPress={handleJoinToggle}
          disabled={loading || checkingStatus}
        >
          {loading || checkingStatus
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.joinText}>🤝 Join Free</Text>
          }
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Hero (full)
  heroWrap: { position: 'relative', height: 300 },
  heroImage: { width: '100%', height: '100%' },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.38)' },
  backBtn: { position: 'absolute', top: 52, left: 16, backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 20, padding: 9 },
  shareBtn: { position: 'absolute', top: 52, right: 16, backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 20, padding: 9 },
  heroContent: { position: 'absolute', bottom: 20, left: 18, right: 18 },
  categoryPill: { alignSelf: 'flex-start', backgroundColor: BRAND, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 8 },
  categoryPillText: { color: '#fff', fontSize: 11, fontWeight: '700', textTransform: 'capitalize' },
  heroTitle: { fontSize: 26, fontWeight: '900', color: '#fff', lineHeight: 32 },

  // Hero (compact — joined)
  compactHero: { position: 'relative', height: 160 },
  compactHeroImage: { width: '100%', height: '100%' },
  compactHeroContent: { position: 'absolute', bottom: 14, left: 18, right: 18 },
  compactHeroTitle: { fontSize: 20, fontWeight: '800', color: '#fff' },
  memberActiveBadge: { alignSelf: 'flex-start', backgroundColor: BRAND, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3, marginBottom: 6 },
  memberActiveBadgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },

  // Members
  membersCard: { backgroundColor: '#fff', marginHorizontal: 16, marginTop: -20, borderRadius: 18, padding: 16, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4, marginBottom: 12 },
  membersCardCompact: { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 12, borderRadius: 14, padding: 14, marginBottom: 4 },
  membersRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14, gap: 12 },
  avatarStrip: { flexDirection: 'row', alignItems: 'center' },
  avatarCircle: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  avatarImg: { width: 32, height: 32, borderRadius: 16 },
  avatarInitials: { color: '#fff', fontWeight: '800', fontSize: 12 },
  avatarMore: { color: '#888', fontWeight: '700', fontSize: 11 },
  memberCountText: { fontSize: 13, fontWeight: '700', color: '#1a1a1a', flex: 1 },

  joinBtn: { backgroundColor: BRAND, borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  joinText: { color: '#fff', fontWeight: '800', fontSize: 15 },

  // Sections
  sectionPad: { backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 12, borderRadius: 18, padding: 18 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: '#1a1a1a', marginBottom: 10 },
  description: { fontSize: 14, color: '#555', lineHeight: 22 },

  // Reads
  readsHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  biweeklyBadge: { backgroundColor: '#fff3e0', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  biweeklyText: { fontSize: 11, color: '#f5a623', fontWeight: '700' },
  readsSub: { fontSize: 13, color: '#aaa', marginBottom: 14 },
  readsTeaser: { position: 'relative' },
  teaserOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, top: '40%', backgroundColor: 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center', borderRadius: 14 },
  teaserText: { fontSize: 15, fontWeight: '800', color: BRAND },
  readCard: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f5f5f5' },
  readEmojiBg: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  readEmoji: { fontSize: 26 },
  readBody: { flex: 1 },
  readTitle: { fontSize: 14, fontWeight: '700', color: '#1a1a1a', marginBottom: 3 },
  readSubtitle: { fontSize: 12, color: '#888', lineHeight: 17, marginBottom: 5 },
  readMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  readMetaText: { fontSize: 11, color: '#bbb' },
  readMetaDot: { fontSize: 11, color: '#bbb' },

  // Events
  eventCard: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  eventImage: { width: 58, height: 58, borderRadius: 10 },
  eventInfo: { flex: 1 },
  eventTitle: { fontSize: 13, fontWeight: '700', color: '#1a1a1a', marginBottom: 3 },
  eventDate: { fontSize: 12, color: BRAND, marginBottom: 2 },
  eventLocation: { fontSize: 12, color: '#aaa' },

  // Pinned
  pinnedCard: { backgroundColor: '#f8f9fb', borderRadius: 14, padding: 14, borderLeftWidth: 3, borderLeftColor: BRAND },
  pinnedHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  pinnedPhoto: { width: 42, height: 42, borderRadius: 21, borderWidth: 2, borderColor: BRAND },
  pinnedAvatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: BRAND, alignItems: 'center', justifyContent: 'center' },
  pinnedAvatarText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  pinnedName: { fontSize: 14, fontWeight: '700', color: '#1a1a1a' },
  pinnedRole: { fontSize: 11, color: '#aaa' },
  pinnedBadge: { backgroundColor: '#fff', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  pinnedBadgeText: { fontSize: 11, color: '#888' },
  pinnedText: { fontSize: 14, color: '#444', lineHeight: 22 },

  // Benefits
  benefitsList: { gap: 12 },
  benefitItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  benefitIcon: { fontSize: 18, width: 26 },
  benefitText: { fontSize: 14, color: '#444', flex: 1 },

  // WhatsApp
  whatsappCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#f9f9f9', borderRadius: 14, padding: 14, borderWidth: 1.5, borderColor: '#eee' },
  whatsappIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#e8f9f0', alignItems: 'center', justifyContent: 'center' },
  whatsappTitle: { fontSize: 14, fontWeight: '700', color: '#222', marginBottom: 2 },
  whatsappSub: { fontSize: 12, color: '#aaa' },
  soonBadge: { backgroundColor: '#f0f0f0', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  soonText: { fontSize: 11, color: '#aaa', fontWeight: '700' },

  // About toggle (joined view)
  aboutToggle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },

  // Footer
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', gap: 10, padding: 16, paddingBottom: 28, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#f0f0f0' },
  shareFooterBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1.5, borderColor: BRAND, borderRadius: 12, paddingVertical: 13, paddingHorizontal: 16 },
  shareFooterText: { color: BRAND, fontWeight: '700', fontSize: 14 },
  joinFooterBtn: { flex: 1, backgroundColor: BRAND, borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  leaveBtn: { flex: 1, backgroundColor: '#f5f5f5', borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  leaveBtnText: { color: '#999', fontWeight: '700', fontSize: 14 },
});
