import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';

const USER_TYPES = [
  { value: 'traveler', label: 'Traveller', emoji: '🎒' },
  { value: 'expat', label: 'Expat', emoji: '🌏' },
  { value: 'digital_nomad', label: 'Digital Nomad', emoji: '💻' },
  { value: 'returning_nepali', label: 'Returning Nepali', emoji: '🇳🇵' },
];

const DEFAULT_AVATARS = [
  require('../../assets/images/avatars/avatar1.png'),
  require('../../assets/images/avatars/avatar2.png'),
  require('../../assets/images/avatars/avatar3.png'),
  require('../../assets/images/avatars/avatar4.png'),
  require('../../assets/images/avatars/avatar5.png'),
  require('../../assets/images/avatars/avatar6.png'),
  require('../../assets/images/avatars/avatar7.png'),
  require('../../assets/images/avatars/avatar8.png'),
  require('../../assets/images/avatars/avatar9.png'),
  require('../../assets/images/avatars/avatar10.png'),
  require('../../assets/images/avatars/avatar11.png'),
  require('../../assets/images/avatars/avatar12.png'),
];

const BRAND = '#2DC4D4';

export default function MeScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [attendingEvents, setAttendingEvents] = useState<any[]>([]);
  const [joinedCommunities, setJoinedCommunities] = useState<any[]>([]);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  // Edit form fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');
  const usernameTimer = useRef<any>(null);
  const [userType, setUserType] = useState('traveler');

  // Refetch every time this tab comes into focus — keeps data in sync with other tabs
  useFocusEffect(
    useCallback(() => {
      if (user) {
        fetchProfile();
        fetchBookings();
        fetchAttendingEvents();
        fetchJoinedCommunities();
      }
    }, [user])
  );

  async function fetchBookings() {
    const { data } = await supabase
      .from('bookings')
      .select('*')
      .eq('user_id', user.id)
      .order('booking_date', { ascending: true });
    setBookings(data || []);
  }

  async function fetchAttendingEvents() {
    // Step 1: get event IDs the user has RSVPed to
    const { data: attendees } = await supabase
      .from('event_attendees')
      .select('event_id')
      .eq('user_id', user.id);

    if (!attendees || attendees.length === 0) {
      setAttendingEvents([]);
      return;
    }

    // Step 2: fetch those events
    const eventIds = attendees.map((a: any) => a.event_id);
    const { data: events } = await supabase
      .from('events')
      .select('*')
      .in('id', eventIds);

    const sortedEvents = [...(events || [])].sort((a: any, b: any) => {
      const aTime = a?.event_date ? new Date(a.event_date).getTime() : Number.MAX_SAFE_INTEGER;
      const bTime = b?.event_date ? new Date(b.event_date).getTime() : Number.MAX_SAFE_INTEGER;
      return aTime - bTime;
    });

    setAttendingEvents(sortedEvents);
  }

  async function fetchJoinedCommunities() {
    // Step 1: get community IDs the user has joined
    const { data: memberships } = await supabase
      .from('community_members')
      .select('community_id')
      .eq('user_id', user.id);

    if (!memberships || memberships.length === 0) {
      setJoinedCommunities([]);
      return;
    }

    // Step 2: fetch those communities
    const communityIds = memberships.map((m: any) => m.community_id);
    const { data: communities } = await supabase
      .from('communities')
      .select('*')
      .in('id', communityIds);

    setJoinedCommunities(communities || []);
  }

  async function fetchProfile() {
    setLoading(true);
    const { data } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single();

    if (data) {
      setProfile(data);
      setFirstName(data.first_name || '');
      setLastName(data.last_name || '');
      setUsername(data.username || '');
      setUserType(data.user_type || 'traveler');
    } else {
      // Auto-create profile row for Google sign-in users
      const autoUsername = user.email.split('@')[0];
      const newProfile = {
        id: user.id,
        first_name: '',
        last_name: '',
        full_name: '',
        username: autoUsername,
        user_type: 'traveler',
      };
      await supabase.from('users').insert(newProfile);
      setProfile(newProfile);
      setUsername(autoUsername);
    }
    setLoading(false);
  }

  function onUsernameChange(value: string) {
    const clean = value.toLowerCase().replace(/[^a-z0-9_]/g, '');
    setUsername(clean);
    setUsernameStatus('idle');

    if (usernameTimer.current) clearTimeout(usernameTimer.current);
    if (clean.length < 3 || clean === profile?.username) return;

    setUsernameStatus('checking');
    usernameTimer.current = setTimeout(async () => {
      const { data } = await supabase
        .from('users')
        .select('id')
        .eq('username', clean)
        .neq('id', user.id)
        .maybeSingle();
      setUsernameStatus(data ? 'taken' : 'available');
    }, 600);
  }

  async function handleSave() {
    if (usernameStatus === 'taken') {
      Alert.alert('Username taken', 'Please choose a different username.');
      return;
    }
    if (!firstName.trim()) {
      Alert.alert('First name required', 'Please enter your first name.');
      return;
    }
    if (username.length < 3) {
      Alert.alert('Username too short', 'Username must be at least 3 characters.');
      return;
    }

    // Optimistic update — apply changes immediately and close edit mode
    const previousProfile = profile;
    const updatedProfile = {
      ...profile,
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      full_name: `${firstName.trim()} ${lastName.trim()}`.trim(),
      username,
      user_type: userType,
    };
    setProfile(updatedProfile);
    setEditing(false);

    // Sync to Supabase in background
    const { error } = await supabase
      .from('users')
      .update({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        full_name: `${firstName.trim()} ${lastName.trim()}`.trim(),
        username,
        user_type: userType,
      })
      .eq('id', user.id);

    if (error) {
      // Revert on failure
      setProfile(previousProfile);
      setFirstName(previousProfile?.first_name || '');
      setLastName(previousProfile?.last_name || '');
      setUsername(previousProfile?.username || '');
      setUserType(previousProfile?.user_type || 'traveler');
      setEditing(true);
      Alert.alert('Could not save', error.message);
    }
  }

  function cancelEdit() {
    setFirstName(profile?.first_name || '');
    setLastName(profile?.last_name || '');
    setUsername(profile?.username || '');
    setUserType(profile?.user_type || 'traveler');
    setUsernameStatus('idle');
    setEditing(false);
  }

  function openPhotoPicker() {
    Alert.alert(
      'Change profile photo',
      'Choose how you want to set your photo',
      [
        { text: 'Choose from Nepal avatars', onPress: () => setShowAvatarPicker(true) },
        { text: 'Upload from camera roll', onPress: () => handlePickPhoto() },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  }

  async function handleSelectDefaultAvatar(index: number) {
    // Use the bundled image as the avatar — store a special marker in the DB
    const markerUrl = `default_avatar_${index + 1}`;
    setShowAvatarPicker(false);
    setProfile((prev: any) => ({ ...prev, avatar_url: markerUrl, defaultAvatarIndex: index }));
    await supabase.from('users').update({ avatar_url: markerUrl }).eq('id', user.id);
  }

  async function handlePickPhoto() {
    const { granted } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!granted) {
      Alert.alert('Permission needed', 'Please allow access to your photos in Settings.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled) return;

    setUploadingPhoto(true);
    const uri = result.assets[0].uri;

    // Clean extension — strip any query params iOS sometimes appends
    const rawExt = (uri.split('.').pop() || 'jpg').split('?')[0].toLowerCase();
    const ext = rawExt === 'jpg' ? 'jpeg' : rawExt; // jpg is not a valid MIME subtype
    const path = `${user.id}/avatar.${ext}`;
    const mimeType = `image/${ext}`;

    // arrayBuffer is more reliable than blob() for local file URIs in React Native
    const response = await fetch(uri);
    const arrayBuffer = await response.arrayBuffer();

    const { error } = await supabase.storage
      .from('avatars')
      .upload(path, arrayBuffer, { upsert: true, contentType: mimeType });

    if (error) {
      Alert.alert('Upload failed', error.message);
    } else {
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(path);
      // Append cache-busting param so React Native reloads the new image
      const freshUrl = `${publicUrl}?t=${Date.now()}`;
      await supabase.from('users').update({ avatar_url: freshUrl }).eq('id', user.id);
      setProfile((prev: any) => ({ ...prev, avatar_url: freshUrl }));
    }
    setUploadingPhoto(false);
  }

  function getAvatarSource() {
    const url = profile?.avatar_url;
    if (!url) return null;
    // Default Nepal avatar
    const match = url.match(/^default_avatar_(\d+)$/);
    if (match) {
      const idx = parseInt(match[1], 10) - 1;
      return DEFAULT_AVATARS[idx] ?? null;
    }
    // Uploaded photo URL
    return { uri: url };
  }

  function getInitials() {
    const f = (profile?.first_name || user?.email || '?')[0].toUpperCase();
    const l = profile?.last_name?.[0]?.toUpperCase() || '';
    return f + l;
  }

  function getDisplayName() {
    if (profile?.first_name) {
      return `${profile.first_name}${profile.last_name ? ' ' + profile.last_name : ''}`;
    }
    return user?.email?.split('@')[0] || 'User';
  }

  function getMemberSince() {
    const date = new Date(user?.created_at || Date.now());
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={BRAND} />
      </View>
    );
  }

  // ── AVATAR PICKER MODAL (defined here so it's available in both modes) ──
  const avatarPickerModal = (
    <Modal
      visible={showAvatarPicker}
      animationType="slide"
      transparent
      onRequestClose={() => setShowAvatarPicker(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Choose a Nepal avatar</Text>
            <TouchableOpacity onPress={() => setShowAvatarPicker(false)}>
              <Text style={styles.modalClose}>✕</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={DEFAULT_AVATARS}
            numColumns={3}
            keyExtractor={(_, i) => String(i)}
            contentContainerStyle={styles.avatarGrid}
            renderItem={({ item, index }) => (
              <TouchableOpacity
                style={styles.avatarGridItem}
                onPress={() => handleSelectDefaultAvatar(index)}
              >
                <Image source={item} style={styles.avatarGridImage} />
              </TouchableOpacity>
            )}
          />
          <TouchableOpacity
            style={styles.uploadFromRollBtn}
            onPress={() => { setShowAvatarPicker(false); handlePickPhoto(); }}
          >
            <Text style={styles.uploadFromRollText}>📷  Upload from camera roll instead</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  // ── EDIT MODE ──
  if (editing) {
    return (
      <View style={{ flex: 1 }}>
      {avatarPickerModal}
      <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.editHeader}>
          <TouchableOpacity onPress={cancelEdit}>
            <Text style={styles.cancelBtn}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.editTitle}>Edit Profile</Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={styles.saveBtn}>Save</Text>
          </TouchableOpacity>
        </View>

        {/* Avatar */}
        <View style={styles.editAvatarSection}>
          <TouchableOpacity onPress={openPhotoPicker} style={styles.avatarWrap}>
            {getAvatarSource()
              ? <Image source={getAvatarSource()!} style={styles.avatarLarge} />
              : <View style={[styles.avatarLarge, styles.avatarFallbackEdit]}>
                  <Text style={styles.avatarInitialsEdit}>{getInitials()}</Text>
                </View>
            }
            <View style={styles.cameraOverlay}>
              {uploadingPhoto
                ? <ActivityIndicator size="small" color="#fff" />
                : <Text style={styles.cameraIcon}>📷</Text>
              }
            </View>
          </TouchableOpacity>
          <Text style={styles.changePhotoText}>Tap to change photo</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>

          <Text style={styles.fieldLabel}>FIRST NAME</Text>
          <TextInput
            style={styles.fieldInput}
            value={firstName}
            onChangeText={setFirstName}
            placeholder="Your first name"
            placeholderTextColor="#ccc"
            autoCorrect={false}
          />

          <Text style={styles.fieldLabel}>LAST NAME</Text>
          <TextInput
            style={styles.fieldInput}
            value={lastName}
            onChangeText={setLastName}
            placeholder="Your last name"
            placeholderTextColor="#ccc"
            autoCorrect={false}
          />

          <Text style={styles.fieldLabel}>USERNAME</Text>
          <View style={styles.usernameRow}>
            <Text style={styles.atSign}>@</Text>
            <TextInput
              style={[styles.fieldInput, styles.usernameInput]}
              value={username}
              onChangeText={onUsernameChange}
              placeholder="yourname"
              placeholderTextColor="#ccc"
              autoCapitalize="none"
              autoCorrect={false}
            />
            {usernameStatus === 'checking' && <ActivityIndicator size="small" color={BRAND} style={styles.statusIcon} />}
            {usernameStatus === 'available' && <Text style={styles.statusAvailable}>✓</Text>}
            {usernameStatus === 'taken' && <Text style={styles.statusTaken}>✗</Text>}
          </View>
          {usernameStatus === 'taken' && (
            <Text style={styles.usernameTakenMsg}>This username is already taken.</Text>
          )}
          <Text style={styles.usernameHint}>
            Letters, numbers and underscores only. Min. 3 characters.
          </Text>

          <Text style={styles.fieldLabel}>I AM A</Text>
          <View style={styles.userTypeGrid}>
            {USER_TYPES.map(type => (
              <TouchableOpacity
                key={type.value}
                style={[styles.userTypeBtn, userType === type.value && styles.userTypeBtnActive]}
                onPress={() => setUserType(type.value)}
              >
                <Text style={styles.userTypeEmoji}>{type.emoji}</Text>
                <Text style={[styles.userTypeLabel, userType === type.value && styles.userTypeLabelActive]}>
                  {type.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.fieldLabel}>EMAIL</Text>
          <View style={styles.fieldInputLocked}>
            <Text style={styles.lockedText}>{user?.email}</Text>
            <View style={styles.lockedBadge}>
              <Text style={styles.lockedBadgeText}>Locked</Text>
            </View>
          </View>

        </View>
      </ScrollView>
      </View>
    );
  }

  // ── VIEW MODE ──
  return (
    <View style={{ flex: 1 }}>
    {avatarPickerModal}
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>

      {/* Teal header with avatar */}
      <View style={styles.profileHeader}>
        <TouchableOpacity onPress={openPhotoPicker} style={styles.avatarWrap}>
          {getAvatarSource()
            ? <Image source={getAvatarSource()!} style={styles.avatarLarge} />
            : <View style={[styles.avatarLarge, styles.avatarWhite]}>
                <Text style={styles.avatarInitialsTeal}>{getInitials()}</Text>
              </View>
          }
          {uploadingPhoto && (
            <View style={styles.cameraOverlay}>
              <ActivityIndicator size="small" color="#fff" />
            </View>
          )}
        </TouchableOpacity>

        <Text style={styles.profileName}>{getDisplayName()}</Text>
        <Text style={styles.profileUsername}>@{profile?.username || user?.email?.split('@')[0]}</Text>

        <TouchableOpacity style={styles.editBtn} onPress={() => setEditing(true)}>
          <Text style={styles.editBtnText}>Edit Profile</Text>
        </TouchableOpacity>
      </View>

      {/* Account details */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>ACCOUNT</Text>
        <View style={styles.detailRow}>
          <Text style={styles.detailKey}>Email</Text>
          <Text style={styles.detailValue} numberOfLines={1}>{user?.email}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailKey}>Member since</Text>
          <Text style={styles.detailValue}>{getMemberSince()}</Text>
        </View>
        <View style={[styles.detailRow, { borderBottomWidth: 0 }]}>
          <Text style={styles.detailKey}>I am a</Text>
          <Text style={[styles.detailValue, { color: BRAND, fontWeight: '600' }]}>
            {USER_TYPES.find(t => t.value === profile?.user_type)?.emoji}{' '}
            {USER_TYPES.find(t => t.value === profile?.user_type)?.label || 'Traveller'}
          </Text>
        </View>
      </View>

      {/* Bookings */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>MY BOOKINGS</Text>
        {bookings.length === 0 ? (
          <View style={styles.emptyBookings}>
            <Text style={styles.emptyBookingsIcon}>🎒</Text>
            <Text style={styles.emptyBookingsText}>No bookings yet</Text>
            <Text style={styles.emptyBookingsSub}>Your booked experiences will appear here</Text>
          </View>
        ) : (
          bookings.map((booking, i) => (
            (() => {
              const isTrainingBooking = booking.content_type === 'training' || Boolean(booking.training_id);
              const detailPath = isTrainingBooking ? '/details/training' : '/details/experience';
              const detailId = isTrainingBooking ? booking.training_id : booking.experience_id;
              return (
            <TouchableOpacity
              key={booking.id}
              style={[styles.bookingRow, i === bookings.length - 1 && { borderBottomWidth: 0 }]}
              onPress={() => detailId && router.push({ pathname: detailPath as any, params: { id: detailId } })}
              activeOpacity={detailId ? 0.7 : 1}
            >
              {booking.experience_image
                ? <Image source={{ uri: booking.experience_image }} style={styles.bookingImage} />
                : <View style={[styles.bookingImage, styles.bookingImagePlaceholder]}>
                    <Text style={{ fontSize: 22 }}>✨</Text>
                  </View>
              }
              <View style={styles.bookingInfo}>
                <Text style={styles.bookingTitle} numberOfLines={2}>{booking.experience_title}</Text>
                <Text style={styles.bookingMeta}>
                  📅 {booking.booking_date
                    ? new Date(booking.booking_date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                    : '—'}
                </Text>
                <Text style={styles.bookingMeta}>
                  👥 {booking.num_people} {booking.num_people === 1 ? 'person' : 'people'}  ·  ${booking.total_price}
                </Text>
                {isTrainingBooking ? (
                  <Text style={styles.bookingMeta}>🎓 Training booking</Text>
                ) : null}
              </View>
              <View style={[styles.statusBadge, booking.status === 'confirmed' && styles.statusConfirmed]}>
                <Text style={[styles.statusText, booking.status === 'confirmed' && styles.statusTextConfirmed]}>
                  {booking.status === 'confirmed' ? 'Confirmed' : booking.status}
                </Text>
              </View>
            </TouchableOpacity>
              );
            })()
          ))
        )}
      </View>

      {/* Events */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>MY EVENTS</Text>
        {attendingEvents.length === 0 ? (
          <View style={styles.emptyBookings}>
            <Text style={styles.emptyBookingsIcon}>📅</Text>
            <Text style={styles.emptyBookingsText}>No events yet</Text>
            <Text style={styles.emptyBookingsSub}>Browse events and RSVP to see them here</Text>
          </View>
        ) : (
          attendingEvents.map((ev, i) => (
            <TouchableOpacity
              key={ev.id}
              style={[styles.bookingRow, i === attendingEvents.length - 1 && { borderBottomWidth: 0 }]}
              onPress={() => router.push({ pathname: '/details/event', params: { id: ev.id, title: ev.title, image_url: ev.image_url, location: ev.location, event_date: ev.event_date, description: ev.description } })}
              activeOpacity={0.7}
            >
              {ev.image_url
                ? <Image source={{ uri: ev.image_url }} style={styles.bookingImage} />
                : <View style={[styles.bookingImage, styles.bookingImagePlaceholder]}>
                    <Text style={{ fontSize: 22 }}>🎉</Text>
                  </View>
              }
              <View style={styles.bookingInfo}>
                <Text style={styles.bookingTitle} numberOfLines={2}>{ev.title}</Text>
                {ev.event_date && (
                  <Text style={styles.bookingMeta}>
                    📅 {new Date(ev.event_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </Text>
                )}
                {ev.location && (
                  <Text style={styles.bookingMeta}>📍 {ev.location}</Text>
                )}
              </View>
              <View style={[styles.statusBadge, styles.statusConfirmed]}>
                <Text style={[styles.statusText, styles.statusTextConfirmed]}>Going</Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>

      {/* Communities */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>MY COMMUNITIES</Text>
        {joinedCommunities.length === 0 ? (
          <View style={styles.emptyBookings}>
            <Text style={styles.emptyBookingsIcon}>🤝</Text>
            <Text style={styles.emptyBookingsText}>No communities yet</Text>
            <Text style={styles.emptyBookingsSub}>Join a community to see it here</Text>
          </View>
        ) : (
          joinedCommunities.map((c, i) => (
            <TouchableOpacity
              key={c.id}
              style={[styles.bookingRow, i === joinedCommunities.length - 1 && { borderBottomWidth: 0 }]}
              onPress={() => router.push({ pathname: '/details/community', params: { id: c.id, name: c.name, image_url: c.image_url, description: c.description, emoji: c.emoji, category: c.category, member_count: c.member_count } })}
              activeOpacity={0.7}
            >
              {c.image_url
                ? <Image source={{ uri: c.image_url }} style={styles.bookingImage} />
                : <View style={[styles.bookingImage, styles.bookingImagePlaceholder]}>
                    <Text style={{ fontSize: 22 }}>{c.emoji || '🌏'}</Text>
                  </View>
              }
              <View style={styles.bookingInfo}>
                <Text style={styles.bookingTitle} numberOfLines={1}>{c.emoji} {c.name}</Text>
                <Text style={styles.bookingMeta}>{c.category}</Text>
                {c.member_count > 0 && (
                  <Text style={styles.bookingMeta}>👥 {c.member_count} members</Text>
                )}
              </View>
              <View style={[styles.statusBadge, { backgroundColor: '#e8f4ff' }]}>
                <Text style={[styles.statusText, { color: '#4a90d9' }]}>Member</Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>

      {/* Sign out */}
      <TouchableOpacity
        style={styles.signOutBtn}
        onPress={() => Alert.alert('Sign out', 'Are you sure?', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Sign Out', style: 'destructive', onPress: async () => {
            await supabase.auth.signOut();
          }},
        ])}
      >
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>

    </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  // ── View mode ──
  profileHeader: {
    backgroundColor: BRAND,
    alignItems: 'center',
    paddingTop: 70,
    paddingBottom: 32,
  },
  avatarWrap: { position: 'relative', marginBottom: 14 },
  avatarLarge: { width: 100, height: 100, borderRadius: 50 },
  avatarWhite: {
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitialsTeal: { fontSize: 36, fontWeight: '800', color: BRAND },
  avatarFallbackEdit: {
    backgroundColor: '#e8f9fb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitialsEdit: { fontSize: 36, fontWeight: '800', color: BRAND },
  cameraOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 16,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraIcon: { fontSize: 15 },
  profileName: { fontSize: 22, fontWeight: '800', color: '#fff', marginBottom: 4 },
  profileUsername: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginBottom: 18 },
  editBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.6)',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 24,
  },
  editBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  section: {
    backgroundColor: '#fff',
    marginTop: 16,
    marginHorizontal: 16,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#aaa',
    letterSpacing: 0.8,
    paddingTop: 12,
    paddingBottom: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailKey: { fontSize: 14, color: '#888' },
  detailValue: { fontSize: 14, color: '#1a1a1a', fontWeight: '500', maxWidth: '60%', textAlign: 'right' },

  emptyBookings: {
    alignItems: 'center',
    paddingVertical: 28,
  },
  emptyBookingsIcon: { fontSize: 32, marginBottom: 8 },
  emptyBookingsText: { fontSize: 15, fontWeight: '700', color: '#1a1a1a', marginBottom: 4 },
  emptyBookingsSub: { fontSize: 13, color: '#bbb', textAlign: 'center' },

  bookingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    gap: 12,
  },
  bookingImage: {
    width: 56,
    height: 56,
    borderRadius: 10,
  },
  bookingImagePlaceholder: {
    backgroundColor: '#e8f9fb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookingInfo: { flex: 1 },
  bookingTitle: { fontSize: 13, fontWeight: '700', color: '#1a1a1a', marginBottom: 4 },
  bookingMeta: { fontSize: 12, color: '#888', marginBottom: 2 },
  statusBadge: {
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusConfirmed: { backgroundColor: '#e6f9f0' },
  statusText: { fontSize: 11, fontWeight: '700', color: '#999' },
  statusTextConfirmed: { color: '#22c55e' },

  signOutBtn: {
    margin: 16,
    marginTop: 20,
    borderWidth: 1.5,
    borderColor: '#ff4444',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
  },
  signOutText: { color: '#ff4444', fontWeight: '700', fontSize: 15 },

  // ── Edit mode ──
  editHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 64,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  cancelBtn: { fontSize: 16, color: '#888' },
  editTitle: { fontSize: 17, fontWeight: '700', color: '#1a1a1a' },
  saveBtn: { fontSize: 16, color: BRAND, fontWeight: '700' },

  editAvatarSection: { alignItems: 'center', paddingVertical: 28, backgroundColor: '#fff' },
  changePhotoText: { fontSize: 13, color: BRAND, fontWeight: '600', marginTop: 8 },

  form: {
    backgroundColor: '#fff',
    marginTop: 12,
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#aaa',
    letterSpacing: 0.8,
    marginTop: 20,
    marginBottom: 8,
  },
  fieldInput: {
    borderWidth: 1.5,
    borderColor: '#eee',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: '#1a1a1a',
    backgroundColor: '#fafafa',
  },
  usernameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  atSign: { fontSize: 18, color: '#888', fontWeight: '600' },
  usernameInput: { flex: 1 },
  statusIcon: { marginLeft: 8 },
  statusAvailable: { fontSize: 20, color: '#22c55e', fontWeight: '700', marginLeft: 8 },
  statusTaken: { fontSize: 20, color: '#ef4444', fontWeight: '700', marginLeft: 8 },
  usernameTakenMsg: { fontSize: 12, color: '#ef4444', marginTop: 6 },
  usernameHint: { fontSize: 12, color: '#bbb', marginTop: 6 },
  fieldInputLocked: {
    borderWidth: 1.5,
    borderColor: '#eee',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
  },
  lockedText: { fontSize: 15, color: '#aaa', flex: 1 },
  lockedBadge: {
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  lockedBadgeText: { fontSize: 11, color: '#aaa', fontWeight: '600' },

  // User type selector
  userTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 4,
  },
  userTypeBtn: {
    width: '47%',
    borderWidth: 1.5,
    borderColor: '#eee',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    backgroundColor: '#fafafa',
    gap: 6,
  },
  userTypeBtnActive: {
    borderColor: BRAND,
    backgroundColor: '#e8f9fb',
  },
  userTypeEmoji: { fontSize: 24 },
  userTypeLabel: { fontSize: 13, fontWeight: '600', color: '#888' },
  userTypeLabelActive: { color: BRAND },

  // Avatar picker modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 36,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: { fontSize: 17, fontWeight: '700', color: '#1a1a1a' },
  modalClose: { fontSize: 18, color: '#aaa', fontWeight: '600' },
  avatarGrid: {
    paddingHorizontal: 12,
    paddingTop: 16,
    paddingBottom: 8,
  },
  avatarGridItem: {
    flex: 1,
    margin: 6,
    borderRadius: 16,
    overflow: 'hidden',
    aspectRatio: 1,
  },
  avatarGridImage: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
  },
  uploadFromRollBtn: {
    marginHorizontal: 20,
    marginTop: 8,
    paddingVertical: 14,
    borderWidth: 1.5,
    borderColor: '#e0e0e0',
    borderRadius: 14,
    alignItems: 'center',
  },
  uploadFromRollText: { fontSize: 14, color: '#555', fontWeight: '600' },
});
