import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const BRAND = '#2DC4D4';

export default function ConfirmationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    experienceTitle: string;
    date: string;
    guests: string;
    total: string;
  }>();
  const { experienceTitle, date, guests, total } = params;

  // Entrance animations
  const checkScale = useRef(new Animated.Value(0)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardTranslate = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(checkScale, { toValue: 1, friction: 5, useNativeDriver: true }),
      Animated.parallel([
        Animated.timing(cardOpacity, {
          toValue: 1, duration: 400, easing: Easing.out(Easing.ease), useNativeDriver: true,
        }),
        Animated.timing(cardTranslate, {
          toValue: 0, duration: 400, easing: Easing.out(Easing.ease), useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>

      {/* Checkmark */}
      <Animated.View style={[styles.checkCircle, { transform: [{ scale: checkScale }] }]}>
        <Text style={styles.checkIcon}>✓</Text>
      </Animated.View>

      <Text style={styles.heading}>Booking Confirmed!</Text>
      <Text style={styles.subheading}>
        You're all set. See you in Nepal! 🇳🇵
      </Text>

      {/* Details card */}
      <Animated.View style={[
        styles.detailsCard,
        { opacity: cardOpacity, transform: [{ translateY: cardTranslate }] }
      ]}>
        <Text style={styles.detailsHeading}>Your Booking</Text>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>✨  Experience</Text>
          <Text style={styles.detailValue} numberOfLines={2}>{experienceTitle}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>📅  Date</Text>
          <Text style={styles.detailValue}>{date}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>👥  Guests</Text>
          <Text style={styles.detailValue}>{guests} {Number(guests) === 1 ? 'person' : 'people'}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>💰  Total paid</Text>
          <Text style={[styles.detailValue, styles.totalPaid]}>${total}</Text>
        </View>
      </Animated.View>

      {/* Actions */}
      <TouchableOpacity
        style={styles.homeBtn}
        onPress={() => router.replace('/(tabs)')}
      >
        <Text style={styles.homeBtnText}>Back to Home</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.exploreBtn}
        onPress={() => router.replace('/(tabs)/explore')}
      >
        <Text style={styles.exploreBtnText}>Browse more experiences</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 24, paddingBottom: 40,
  },

  checkCircle: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: BRAND, alignItems: 'center', justifyContent: 'center',
    marginBottom: 20,
    shadowColor: BRAND, shadowOpacity: 0.35, shadowRadius: 16, shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  checkIcon: { fontSize: 44, color: '#fff', fontWeight: '800' },

  heading: {
    fontSize: 26, fontWeight: '800', color: '#1a1a1a', marginBottom: 6, textAlign: 'center',
  },
  subheading: {
    fontSize: 15, color: '#777', marginBottom: 28, textAlign: 'center',
  },

  detailsCard: {
    width: '100%', backgroundColor: '#f9f9f9',
    borderRadius: 18, padding: 20, marginBottom: 24,
    borderWidth: 1, borderColor: '#eee',
  },
  detailsHeading: {
    fontSize: 13, fontWeight: '700', color: '#aaa',
    letterSpacing: 0.8, marginBottom: 14,
  },
  detailRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12,
  },
  detailLabel: { fontSize: 14, color: '#888', flex: 1 },
  detailValue: {
    fontSize: 14, fontWeight: '600', color: '#1a1a1a',
    flex: 2, textAlign: 'right',
  },
  totalPaid: { color: BRAND, fontSize: 17, fontWeight: '800' },
  divider: { height: 1, backgroundColor: '#eee', marginVertical: 12 },

  homeBtn: {
    width: '100%', backgroundColor: BRAND,
    paddingVertical: 17, borderRadius: 14, alignItems: 'center', marginBottom: 12,
  },
  homeBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  exploreBtn: {
    width: '100%', paddingVertical: 14, alignItems: 'center',
  },
  exploreBtnText: { fontSize: 14, color: BRAND, fontWeight: '600' },
});
