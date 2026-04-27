import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../hooks/useAuth';
import { trackCommunityJoinClick } from '../../lib/community-analytics';
import { resolveCommunityWhatsappLink } from '../../lib/community-whatsapp';
import { supabase } from '../../lib/supabase';

const BRAND = '#2DC4D4';

export default function CommunityScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [communities, setCommunities] = useState<any[]>([]);
  const [joinedIds, setJoinedIds] = useState<Set<string>>(new Set());
  const [joiningId, setJoiningId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    fetchCommunities();
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      fetchCommunities();
      if (user) fetchJoined();
      else setJoinedIds(new Set());
    }, [user])
  );

  async function fetchCommunities() {
    setLoadError(null);
    const { data, error } = await supabase
      .from('communities')
      .select('*')
      .or('status.eq.published,status.eq.live,status.is.null');

    if (error) {
      console.error('Community published-content query failed:', error);
      setLoadError(error.message);
    }

    setCommunities(data || []);
  }

  async function fetchJoined() {
    const { data } = await supabase
      .from('community_members')
      .select('community_id')
      .eq('user_id', user.id);
    setJoinedIds(new Set((data || []).map((r: any) => r.community_id)));
  }

  async function openCommunityChat(link?: string | null) {
    const url = (link || '').trim();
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

  async function handleJoinToggle(community: any) {
    if (!user) {
      router.push('/(tabs)/me' as any);
      return;
    }
    const communityId = community.id;
    setJoiningId(communityId);
    const isJoined = joinedIds.has(communityId);

    if (isJoined) {
      await supabase
        .from('community_members')
        .delete()
        .eq('community_id', communityId)
        .eq('user_id', user.id);
      setJoinedIds(prev => { const next = new Set(prev); next.delete(communityId); return next; });
    } else {
      await trackCommunityJoinClick({
        communityId,
        userId: user.id,
        source: 'community_tab',
        whatsappLink: resolveCommunityWhatsappLink(community.name, community.whatsapp_link),
      });
      await supabase
        .from('community_members')
        .insert({ community_id: communityId, user_id: user.id });
      setJoinedIds(prev => new Set([...prev, communityId]));
      await openCommunityChat(resolveCommunityWhatsappLink(community.name, community.whatsapp_link));
    }
    setJoiningId(null);
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Communities</Text>
        <Text style={styles.headerSub}>Find your people in Nepal</Text>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {loadError ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>
              Could not load published communities: {loadError}
            </Text>
          </View>
        ) : null}

        {communities.map((community) => {
          const joined = joinedIds.has(community.id);
          const loading = joiningId === community.id;
          return (
            <TouchableOpacity
              key={community.id}
              style={styles.card}
              onPress={() => {
                const params = {
                  id: community.id,
                  name: community.name,
                  image_url: community.image_url,
                  description: community.description,
                  emoji: community.emoji,
                  category: community.category,
                  member_count: community.member_count,
                  whatsapp_link: resolveCommunityWhatsappLink(community.name, community.whatsapp_link),
                };
                // If already joined, go straight to the feed page
                if (joined) {
                  router.push({ pathname: '/details/community-feed' as any, params });
                } else {
                  router.push({ pathname: '/details/community' as any, params });
                }
              }}
              activeOpacity={0.85}
            >
              {community.image_url
                ? <Image source={{ uri: community.image_url }} style={styles.avatar} />
                : <View style={[styles.avatar, styles.avatarFallback]}>
                    <Text style={{ fontSize: 24 }}>{community.emoji || '🌏'}</Text>
                  </View>
              }
              <View style={styles.cardBody}>
                <Text style={styles.cardTitle}>{community.emoji} {community.name}</Text>
                <Text style={styles.cardDesc} numberOfLines={2}>
                  {community.description || 'A community for Nepal lovers.'}
                </Text>
                <View style={styles.cardMeta}>
                  <Text style={styles.cardCategory}>{community.category}</Text>
                  {community.member_count > 0 && (
                    <Text style={styles.memberCount}>· {community.member_count} members</Text>
                  )}
                </View>
              </View>
              <TouchableOpacity
                style={[styles.joinBtn, joined && styles.joinBtnJoined]}
                onPress={(e) => { e.stopPropagation(); void handleJoinToggle(community); }}
                disabled={loading}
              >
                {loading
                  ? <ActivityIndicator size="small" color={joined ? '#aaa' : '#fff'} />
                  : <Text style={[styles.joinText, joined && styles.joinTextJoined]}>
                      {joined ? '✓ Joined' : 'Join'}
                    </Text>
                }
              </TouchableOpacity>
            </TouchableOpacity>
          );
        })}
        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9f9f9' },
  header: {
    backgroundColor: BRAND,
    paddingTop: 60,
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#fff' },
  headerSub: { fontSize: 13, color: '#e0f7fa', marginTop: 4 },
  list: { padding: 16, gap: 12 },
  errorBanner: {
    backgroundColor: '#ffe8e8',
    borderRadius: 12,
    padding: 10,
  },
  errorBannerText: {
    color: '#b24545',
    fontSize: 12,
    fontWeight: '700',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 2,
    gap: 12,
  },
  avatar: { width: 52, height: 52, borderRadius: 26 },
  avatarFallback: {
    backgroundColor: '#e8f9fb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#222', marginBottom: 3 },
  cardDesc: { fontSize: 12, color: '#888', marginBottom: 4 },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cardCategory: { fontSize: 11, color: BRAND, fontWeight: '600', textTransform: 'capitalize' },
  memberCount: { fontSize: 11, color: '#bbb' },
  joinBtn: {
    backgroundColor: BRAND,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
    minWidth: 64,
    alignItems: 'center',
  },
  joinBtnJoined: {
    backgroundColor: '#f0f0f0',
  },
  joinText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  joinTextJoined: { color: '#888' },
});
