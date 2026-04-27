import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator, Alert, ScrollView,
  StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { ExperienceAvailabilityRange, isDateBookableForExperience } from '../../lib/experience-availability';
import { ExperiencePriceTier, getEffectivePricing } from '../../lib/experience-pricing';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';

const BRAND = '#2DC4D4';

async function getBookedSeatsForDay(
  itemId: string,
  bookingDate: string,
  contentType: 'experience' | 'training'
) {
  const idColumn = contentType === 'training' ? 'training_id' : 'experience_id';
  const { data, error } = await supabase
    .from('bookings')
    .select('num_people')
    .eq('content_type', contentType)
    .eq(idColumn, itemId)
    .eq('booking_date', bookingDate)
    .neq('status', 'cancelled');

  if (error) throw error;

  return (data || []).reduce(
    (sum: number, booking: any) => sum + Number(booking.num_people || 0),
    0
  );
}

export default function PaymentScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const params = useLocalSearchParams<{
    experienceId: string;
    experienceTitle: string;
    experienceImage: string;
    contentType?: string;
    date: string;
    guests: string;
    pricePerPerson: string;
    total: string;
  }>();

  const { experienceId, experienceTitle, experienceImage, contentType, date, guests, pricePerPerson, total } = params;
  const isTraining = contentType === 'training';
  const normalizedContentType: 'experience' | 'training' = isTraining ? 'training' : 'experience';
  const sourceTable = isTraining ? 'trainings' : 'experiences';
  const rangesTable = isTraining ? 'training_availability_ranges' : 'experience_availability_ranges';
  const tiersTable = isTraining ? 'training_price_tiers' : 'experience_price_tiers';

  const [paying, setPaying] = useState(false);

  // Format the date nicely
  const bookingDate = date ? new Date(date + 'T00:00:00') : new Date();
  const formattedDate = bookingDate.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  // ── Save booking to Supabase ──
  async function saveBooking(paymentIntentId: string | null, options?: { isTestMode?: boolean }) {
    if (!user) {
      return { message: 'Please sign in before booking.' };
    }

    const { data: experience, error: experienceError } = await supabase
      .from(sourceTable)
      .select('*')
      .eq('id', experienceId)
      .single();

    if (experienceError) {
      return experienceError;
    }

    const { data: priceTierRows } = await supabase
      .from(tiersTable)
      .select('min_people, max_people, price_per_person, is_active')
      .eq(isTraining ? 'training_id' : 'experience_id', experienceId)
      .eq('is_active', true)
      .order('min_people', { ascending: true });

    const guestsCount = Number(guests);
    const pricing = getEffectivePricing(
      Number((experience as any)?.price ?? 0),
      guestsCount,
      (priceTierRows as ExperiencePriceTier[]) ?? []
    );

    if (pricing.hasTiers && !pricing.matchedTier) {
      return {
        message: `No price tier found for ${guestsCount} guests.`,
      };
    }

    const { data: availabilityRanges } = await supabase
      .from(rangesTable)
      .select('starts_on, ends_on, is_open')
      .eq(isTraining ? 'training_id' : 'experience_id', experienceId)
      .order('starts_on', { ascending: true });

    const bookingDateObj = new Date(date + 'T00:00:00');
    const isBookableDate = isDateBookableForExperience(
      experience,
      bookingDateObj,
      (availabilityRanges as ExperienceAvailabilityRange[]) ?? []
    );

    if (!isBookableDate) {
      return {
        message: experience?.unavailable_reason || 'This date is not available for booking.',
      };
    }

    const capacity = experience?.capacity;
    if (capacity != null) {
      const seatsTakenByType = await getBookedSeatsForDay(experienceId, date, normalizedContentType);
      const seatsRequested = Number(guests);
      const spotsLeft = Math.max(0, Number(capacity) - seatsTakenByType);

      if (seatsRequested > spotsLeft) {
        return {
          message: spotsLeft === 0
            ? 'Sorry, that day is already fully booked.'
            : `Only ${spotsLeft} spot${spotsLeft === 1 ? '' : 's'} left for that day.`,
        };
      }
    }

    const { error } = await supabase.from('bookings').insert({
      user_id: user?.id,
      experience_id: isTraining ? null : experienceId,
      training_id: isTraining ? experienceId : null,
      content_type: normalizedContentType,
      experience_title: experienceTitle,
      experience_image: experienceImage,
      booking_date: date,
      num_people: guestsCount,
      price_per_person: pricing.pricePerPerson,
      total_price: pricing.totalPrice,
      status: 'confirmed',
      payment_status: options?.isTestMode ? 'pending' : 'paid',
      stripe_payment_intent_id: paymentIntentId,
    });
    if (error) {
      if (
        error.message?.includes("bookings_training_id_fkey") ||
        error.message?.includes("training_id")
      ) {
        return {
          message:
            "Database bookings table is not ready for trainings yet. Run supabase/sql/020_bookings_support_trainings.sql and retry.",
        };
      }
      return error;
    }
    return { computedTotal: pricing.totalPrice, computedPerPerson: pricing.pricePerPerson, error: null };
  }

  // ── TEST MODE: confirm booking without real payment ──
  // Remove this button once Stripe is live on a dev build
  async function handleTestConfirm() {
    setPaying(true);
    const result: any = await saveBooking(null, { isTestMode: true });
    if (result?.message || result?.error || result?.code) {
      Alert.alert('Error', result.message || result.error?.message || 'Could not save booking.');
      setPaying(false);
      return;
    }
    router.replace({
      pathname: '/booking/confirmation',
      params: { experienceTitle, date: formattedDate, guests, total: String(result.computedTotal ?? total) },
    });
  }

  // ── STRIPE PAYMENT (requires dev build, not Expo Go) ──
  async function handleStripePayment() {
    if (!user) return;
    setPaying(true);

    try {
      const guestsCount = Number(guests);
      const { data: expForPrice } = await supabase
        .from(sourceTable)
        .select('*')
        .eq('id', experienceId)
        .single();
      const { data: tierRows } = await supabase
        .from(tiersTable)
        .select('min_people, max_people, price_per_person, is_active')
        .eq(isTraining ? 'training_id' : 'experience_id', experienceId)
        .eq('is_active', true)
        .order('min_people', { ascending: true });
      const pricing = getEffectivePricing(
        Number((expForPrice as any)?.price ?? pricePerPerson ?? 0),
        guestsCount,
        (tierRows as ExperiencePriceTier[]) ?? []
      );
      if (pricing.hasTiers && !pricing.matchedTier) {
        throw new Error(`No price tier found for ${guestsCount} guests.`);
      }

      // 1. Create payment intent via Supabase Edge Function
      const { data, error: fnError } = await supabase.functions.invoke('create-payment-intent', {
        body: { amount: Number(pricing.totalPrice), currency: 'usd', experience_title: experienceTitle },
      });
      if (fnError) throw new Error(fnError.message);
      const { clientSecret } = data;

      // 2. Confirm payment with Stripe
      // NOTE: Import and use @stripe/stripe-react-native here once on a dev build
      // const { error: stripeError } = await confirmPayment(clientSecret, { paymentMethodType: 'Card' });
      // if (stripeError) throw new Error(stripeError.message);

      // 3. Save booking
      const dbResult: any = await saveBooking(clientSecret);
      if (dbResult?.message || dbResult?.error || dbResult?.code) {
        throw new Error(dbResult.message || dbResult.error?.message || 'Could not save booking.');
      }

      router.replace({
        pathname: '/booking/confirmation',
        params: { experienceTitle, date: formattedDate, guests, total: String(dbResult.computedTotal ?? pricing.totalPrice) },
      });
    } catch (e: any) {
      Alert.alert('Payment failed', e.message || 'Something went wrong. Please try again.');
    } finally {
      setPaying(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 48 }}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Confirm & Pay</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Booking summary */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryHeading}>Booking Summary</Text>

        <View style={styles.summaryRow}>
          <Text style={styles.summaryIcon}>✨</Text>
          <View style={styles.summaryInfo}>
            <Text style={styles.summaryLabel}>Experience</Text>
            <Text style={styles.summaryValue} numberOfLines={2}>{experienceTitle}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.summaryRow}>
          <Text style={styles.summaryIcon}>📅</Text>
          <View style={styles.summaryInfo}>
            <Text style={styles.summaryLabel}>Date</Text>
            <Text style={styles.summaryValue}>{formattedDate}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.summaryRow}>
          <Text style={styles.summaryIcon}>👥</Text>
          <View style={styles.summaryInfo}>
            <Text style={styles.summaryLabel}>Guests</Text>
            <Text style={styles.summaryValue}>{guests} {Number(guests) === 1 ? 'person' : 'people'}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.summaryRow}>
          <Text style={styles.summaryIcon}>💰</Text>
          <View style={styles.summaryInfo}>
            <Text style={styles.summaryLabel}>Total</Text>
            <Text style={[styles.summaryValue, styles.totalAmount]}>${total}</Text>
          </View>
        </View>
      </View>

      {/* Payment section */}
      <View style={styles.paymentCard}>
        <Text style={styles.paymentHeading}>Payment</Text>
        <Text style={styles.paymentSub}>
          Secure payment powered by Stripe
        </Text>

        {/* Stripe CardField goes here on dev build */}
        {/*
          <CardField
            postalCodeEnabled={false}
            style={styles.cardField}
            cardStyle={{ backgroundColor: '#fafafa', textColor: '#1a1a1a' }}
          />
        */}

        <View style={styles.stripeNotice}>
          <Text style={styles.stripeNoticeText}>
            🔒  Card payment will appear here once the app is running on a device build.
          </Text>
        </View>

        {/* PAY button (for dev build with Stripe) */}
        <TouchableOpacity
          style={[styles.payBtn, paying && styles.payBtnOff]}
          onPress={handleStripePayment}
          disabled={paying}
        >
          {paying
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.payBtnText}>Pay ${total}</Text>
          }
        </TouchableOpacity>

        {/* TEST MODE button — remove before going live */}
        <TouchableOpacity
          style={styles.testBtn}
          onPress={handleTestConfirm}
          disabled={paying}
        >
          <Text style={styles.testBtnText}>
            🧪  Test mode: Confirm without payment
          </Text>
        </TouchableOpacity>
      </View>

      {/* Security note */}
      <Text style={styles.secureNote}>
        🔐  Your payment info is never stored on our servers
      </Text>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 60, paddingBottom: 16,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
  },
  backBtn: { fontSize: 16, color: BRAND, fontWeight: '600', width: 60 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#1a1a1a' },

  summaryCard: {
    margin: 16, backgroundColor: '#fff',
    borderRadius: 16, padding: 20,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  summaryHeading: { fontSize: 15, fontWeight: '700', color: '#1a1a1a', marginBottom: 16 },
  summaryRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  summaryIcon: { fontSize: 20, marginTop: 2 },
  summaryInfo: { flex: 1 },
  summaryLabel: { fontSize: 11, fontWeight: '600', color: '#aaa', letterSpacing: 0.5, marginBottom: 2 },
  summaryValue: { fontSize: 14, fontWeight: '600', color: '#1a1a1a' },
  totalAmount: { fontSize: 20, fontWeight: '800', color: BRAND },
  divider: { height: 1, backgroundColor: '#f0f0f0', marginVertical: 14, marginLeft: 32 },

  paymentCard: {
    marginHorizontal: 16, backgroundColor: '#fff',
    borderRadius: 16, padding: 20,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  paymentHeading: { fontSize: 15, fontWeight: '700', color: '#1a1a1a', marginBottom: 4 },
  paymentSub: { fontSize: 12, color: '#999', marginBottom: 16 },

  stripeNotice: {
    backgroundColor: '#f0fbfc', borderRadius: 10, padding: 14,
    borderWidth: 1, borderColor: '#b8edf2', marginBottom: 16,
  },
  stripeNoticeText: { fontSize: 13, color: '#555', lineHeight: 19 },

  cardField: { width: '100%', height: 50, marginBottom: 16 },

  payBtn: {
    backgroundColor: BRAND, paddingVertical: 16,
    borderRadius: 14, alignItems: 'center', marginBottom: 12,
  },
  payBtnOff: { opacity: 0.6 },
  payBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  testBtn: {
    borderWidth: 1.5, borderColor: '#e0e0e0', borderRadius: 14,
    paddingVertical: 14, alignItems: 'center',
    backgroundColor: '#fafafa',
  },
  testBtnText: { fontSize: 14, color: '#666', fontWeight: '600' },

  secureNote: {
    textAlign: 'center', fontSize: 12, color: '#bbb',
    marginTop: 16, marginBottom: 8,
  },
});
