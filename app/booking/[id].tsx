import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, ScrollView,
  StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { ExperienceAvailabilityRange, hasUpcomingBookableDate, isDateBookableForExperience } from '../../lib/experience-availability';
import { ExperiencePriceTier, getEffectivePricing } from '../../lib/experience-pricing';
import { supabase } from '../../lib/supabase';

const BRAND = '#2DC4D4';
const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];
const DAY_NAMES = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

function formatLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function BookingScreen() {
  const { id, type } = useLocalSearchParams<{ id: string; type?: string }>();
  const router = useRouter();
  const isTraining = type === 'training';
  const contentTable = isTraining ? 'trainings' : 'experiences';
  const rangesTable = isTraining ? 'training_availability_ranges' : 'experience_availability_ranges';
  const tiersTable = isTraining ? 'training_price_tiers' : 'experience_price_tiers';
  const contentLabel = isTraining ? 'training' : 'experience';

  const [experience, setExperience] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [guests, setGuests] = useState(1);
  const [bookedSeats, setBookedSeats] = useState(0);
  const [availabilityRanges, setAvailabilityRanges] = useState<ExperienceAvailabilityRange[]>([]);
  const [priceTiers, setPriceTiers] = useState<ExperiencePriceTier[]>([]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewYear, setViewYear] = useState(today.getFullYear());

  const fetchExperience = useCallback(async () => {
    const { data } = await supabase
      .from(contentTable).select('*').eq('id', id).single();
    setExperience(data);

    if (data?.id) {
      const { data: ranges } = await supabase
        .from(rangesTable)
        .select('starts_on, ends_on, is_open')
        .eq(isTraining ? 'training_id' : 'experience_id', data.id)
        .order('starts_on', { ascending: true });
      setAvailabilityRanges((ranges as ExperienceAvailabilityRange[]) ?? []);
      const { data: tiers } = await supabase
        .from(tiersTable)
        .select('min_people, max_people, price_per_person, is_active')
        .eq(isTraining ? 'training_id' : 'experience_id', data.id)
        .eq('is_active', true)
        .order('min_people', { ascending: true });
      setPriceTiers((tiers as ExperiencePriceTier[]) ?? []);
    } else {
      setAvailabilityRanges([]);
      setPriceTiers([]);
    }

    setLoading(false);
  }, [contentTable, id, isTraining, rangesTable, tiersTable]);

  const fetchAvailabilityForDate = useCallback(async (date: Date) => {
    setAvailabilityLoading(true);
    const bookingDate = formatLocalDate(date);
    const idColumn = isTraining ? 'training_id' : 'experience_id';
    const contentType = isTraining ? 'training' : 'experience';
    const { data, error } = await supabase
      .from('bookings')
      .select('num_people')
      .eq('content_type', contentType)
      .eq(idColumn, id)
      .eq('booking_date', bookingDate)
      .neq('status', 'cancelled');

    if (error) {
      setBookedSeats(0);
    } else {
      const seatsTaken = (data || []).reduce(
        (sum: number, booking: any) => sum + Number(booking.num_people || 0),
        0
      );
      setBookedSeats(seatsTaken);
    }
    setAvailabilityLoading(false);
  }, [id, isTraining]);

  useEffect(() => { if (id) fetchExperience(); }, [id, fetchExperience]);

  useEffect(() => {
    if (!id || !selectedDate) {
      setBookedSeats(0);
      return;
    }
    fetchAvailabilityForDate(selectedDate);
  }, [id, selectedDate, fetchAvailabilityForDate]);

  const pricing = getEffectivePricing(
    Number(experience?.price ?? experience?.price_per_person) || 0,
    guests,
    priceTiers
  );
  const pricePerPerson = pricing.pricePerPerson;
  const total = pricing.totalPrice;
  const guestsOutsideTier = pricing.hasTiers && !pricing.matchedTier;
  const basePricePerPerson = Number(experience?.price ?? experience?.price_per_person) || 0;
  const startsFromPrice = priceTiers.length > 0
    ? Math.min(...priceTiers.map((tier) => Number(tier.price_per_person)))
    : pricePerPerson;
  const capacity = Number(experience?.capacity ?? 0) || null;
  const spotsLeft = capacity !== null ? Math.max(0, capacity - bookedSeats) : null;
  const selectedDateFull = spotsLeft !== null && spotsLeft === 0;
  const exceedsRemainingSpots = spotsLeft !== null && guests > spotsLeft;
  const selectedDateBookable = selectedDate
    ? isDateBookableForExperience(experience, selectedDate, availabilityRanges)
    : false;
  const tierMaxGuests = priceTiers.reduce((max, tier) => {
    if (tier.max_people == null) return max;
    return Math.max(max, Number(tier.max_people));
  }, 0);
  const maxGuestsAllowedByPricing = priceTiers.length > 0
    ? (tierMaxGuests > 0 ? tierMaxGuests : 15)
    : 15;
  const maxGuestsAllowed = spotsLeft !== null
    ? Math.min(maxGuestsAllowedByPricing, spotsLeft)
    : maxGuestsAllowedByPricing;
  const hasAnyUpcomingBookableDate = hasUpcomingBookableDate(experience, availabilityRanges, today);
  const cannotContinue =
    !selectedDate ||
    !selectedDateBookable ||
    guestsOutsideTier ||
    availabilityLoading ||
    selectedDateFull ||
    exceedsRemainingSpots;

  // ── Calendar helpers ──
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOffset = new Date(viewYear, viewMonth, 1).getDay();
  const cells: (number | null)[] = [
    ...Array(firstDayOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  function prevMonth() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  }
  function nextMonth() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  }
  function isPast(day: number) {
    return new Date(viewYear, viewMonth, day) < today;
  }
  function isBookable(day: number) {
    const candidate = new Date(viewYear, viewMonth, day);
    return isDateBookableForExperience(experience, candidate, availabilityRanges);
  }
  function isSelected(day: number) {
    return selectedDate?.getDate() === day &&
      selectedDate?.getMonth() === viewMonth &&
      selectedDate?.getFullYear() === viewYear;
  }

  function handleContinue() {
    if (!selectedDate) {
      Alert.alert('Pick a date', 'Please choose a date for your booking.');
      return;
    }
    if (!selectedDateBookable) {
      Alert.alert('Date unavailable', 'Please pick a date that is inside an open booking range.');
      return;
    }
    if (guestsOutsideTier) {
      Alert.alert('Guest count not priced', 'Please choose a guest count that matches a price tier.');
      return;
    }
    if (selectedDateFull) {
      Alert.alert('Day is full', 'That date is already fully booked. Please pick another day.');
      return;
    }
    if (exceedsRemainingSpots && spotsLeft !== null) {
      Alert.alert(
        'Not enough spots',
        `Only ${spotsLeft} spot${spotsLeft === 1 ? '' : 's'} left for that day.`
      );
      return;
    }
    router.push({
      pathname: '/booking/payment',
      params: {
        experienceId: id,
        experienceTitle: experience?.title ?? '',
        experienceImage: experience?.image_url ?? '',
        contentType: isTraining ? 'training' : 'experience',
        date: formatLocalDate(selectedDate),
        guests: String(guests),
        pricePerPerson: String(pricePerPerson),
        total: String(total),
      },
    });
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={BRAND} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 48 }}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Book Your Spot</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Experience pill */}
      <View style={styles.expCard}>
        <Text style={styles.expTitle} numberOfLines={2}>{experience?.title}</Text>
        <Text style={styles.expPrice}>
          {priceTiers.length > 0
            ? `Group prices start from $${startsFromPrice} per person`
            : `$${pricePerPerson} per person`}
        </Text>
        {priceTiers.length > 0 && basePricePerPerson > 0 ? (
          <Text style={styles.expPriceSubtle}>Solo traveler price: ${basePricePerPerson} per person</Text>
        ) : null}
        {isTraining ? (
          <Text style={styles.expPriceSubtle}>Training bookings are open for future dates.</Text>
        ) : null}
      </View>

      {/* ── Calendar ── */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Choose a date</Text>
        {!hasAnyUpcomingBookableDate ? (
          <View style={styles.availabilityCard}>
            <Text style={[styles.availabilityText, styles.availabilityFull]}>
              This {contentLabel} has no upcoming bookable dates right now.
            </Text>
          </View>
        ) : null}
        <View style={styles.calendar}>

          {/* Month nav */}
          <View style={styles.monthRow}>
            <TouchableOpacity onPress={prevMonth} style={styles.navBtn}>
              <Text style={styles.navArrow}>‹</Text>
            </TouchableOpacity>
            <Text style={styles.monthLabel}>
              {MONTHS[viewMonth]} {viewYear}
            </Text>
            <TouchableOpacity onPress={nextMonth} style={styles.navBtn}>
              <Text style={styles.navArrow}>›</Text>
            </TouchableOpacity>
          </View>

          {/* Day headers */}
          <View style={styles.dayNamesRow}>
            {DAY_NAMES.map(d => (
              <Text key={d} style={styles.dayName}>{d}</Text>
            ))}
          </View>

          {/* Day grid */}
          <View style={styles.grid}>
            {cells.map((day, i) => (
              <View key={i} style={styles.cell}>
                {day !== null && (
                  <TouchableOpacity
                    onPress={() =>
                      !isPast(day) && isBookable(day) && setSelectedDate(new Date(viewYear, viewMonth, day))
                    }
                    disabled={isPast(day) || !isBookable(day)}
                    style={[
                      styles.dayBtn,
                      isSelected(day) && styles.dayBtnActive,
                      (isPast(day) || !isBookable(day)) && styles.dayBtnPast,
                    ]}
                  >
                    <Text style={[
                      styles.dayText,
                      isSelected(day) && styles.dayTextActive,
                      (isPast(day) || !isBookable(day)) && styles.dayTextPast,
                    ]}>
                      {day}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>
        </View>

        {selectedDate && (
          <Text style={styles.dateConfirm}>
            📅 {selectedDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </Text>
        )}
        {selectedDate && (
          <View style={styles.availabilityCard}>
            {availabilityLoading ? (
              <Text style={styles.availabilityText}>Checking availability for this day...</Text>
            ) : capacity === null ? (
              <Text style={styles.availabilityText}>Availability open for this day.</Text>
            ) : selectedDateFull ? (
              <Text style={[styles.availabilityText, styles.availabilityFull]}>
                This day is fully booked.
              </Text>
            ) : !selectedDateBookable ? (
              <Text style={[styles.availabilityText, styles.availabilityFull]}>
                This date is outside the allowed booking windows.
              </Text>
            ) : (
              <Text style={styles.availabilityText}>
                {spotsLeft} of {capacity} spot{capacity === 1 ? '' : 's'} left for this day.
              </Text>
            )}
          </View>
        )}
      </View>

      {/* ── Guests ── */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Number of guests</Text>
        <View style={styles.guestRow}>
          <TouchableOpacity
            style={[styles.guestBtn, guests <= 1 && styles.guestBtnOff]}
            onPress={() => setGuests(g => Math.max(1, g - 1))}
          >
            <Text style={styles.guestBtnIcon}>−</Text>
          </TouchableOpacity>
          <Text style={styles.guestCount}>{guests}</Text>
          <TouchableOpacity
            style={[
              styles.guestBtn,
              (maxGuestsAllowed <= 0 || guests >= maxGuestsAllowed) && styles.guestBtnOff,
            ]}
            onPress={() => {
              setGuests(g => Math.min(Math.max(1, maxGuestsAllowed), g + 1));
            }}
          >
            <Text style={styles.guestBtnIcon}>+</Text>
          </TouchableOpacity>
          <Text style={styles.guestHint}>Max {Math.max(1, maxGuestsAllowed)} per booking</Text>
        </View>
        {guestsOutsideTier ? (
          <Text style={[styles.availabilityText, styles.availabilityFull]}>
            No price tier matches {guests} guests. Please adjust guest count.
          </Text>
        ) : null}
        <View style={styles.perPersonCard}>
          <Text style={styles.perPersonLabel}>Current price per person</Text>
          <Text style={styles.perPersonValue}>${pricePerPerson}</Text>
        </View>
      </View>

      {/* ── Price summary ── */}
      <View style={styles.summary}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryKey}>${pricePerPerson} × {guests} {guests === 1 ? 'guest' : 'guests'}</Text>
          <Text style={styles.summaryVal}>${total}</Text>
        </View>
        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={styles.totalKey}>Total</Text>
          <Text style={styles.totalVal}>${total}</Text>
        </View>
      </View>

      {/* CTA */}
      <TouchableOpacity
        style={[styles.continueBtn, cannotContinue && styles.continueBtnOff]}
        onPress={handleContinue}
        disabled={cannotContinue}
      >
        <Text style={styles.continueBtnText}>
          {!selectedDate
            ? 'Select a date to continue'
            : availabilityLoading
            ? 'Checking availability...'
            : selectedDateFull
            ? 'Pick another date'
            : !selectedDateBookable
            ? 'Pick an available date'
            : guestsOutsideTier
            ? 'Adjust guests for pricing tier'
            : exceedsRemainingSpots
            ? 'Reduce guests or pick another date'
            : 'Continue to Payment  →'}
        </Text>
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 60, paddingBottom: 16,
    borderBottomWidth: 1, borderBottomColor: '#f0f0f0', backgroundColor: '#fff',
  },
  backBtn: { fontSize: 16, color: BRAND, fontWeight: '600', width: 60 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#1a1a1a' },

  expCard: {
    margin: 16, padding: 16,
    backgroundColor: '#f0fbfc', borderRadius: 14,
    borderWidth: 1.5, borderColor: '#b8edf2',
  },
  expTitle: { fontSize: 16, fontWeight: '700', color: '#1a1a1a', marginBottom: 4 },
  expPrice: { fontSize: 14, color: BRAND, fontWeight: '700' },
  expPriceSubtle: { fontSize: 12, color: '#5f6d77', marginTop: 4, fontWeight: '600' },

  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionLabel: { fontSize: 15, fontWeight: '700', color: '#1a1a1a', marginBottom: 12 },

  calendar: { borderWidth: 1, borderColor: '#eee', borderRadius: 16, overflow: 'hidden' },
  monthRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 8, paddingVertical: 12,
    backgroundColor: '#f9f9f9', borderBottomWidth: 1, borderBottomColor: '#eee',
  },
  navBtn: { padding: 8 },
  navArrow: { fontSize: 24, color: BRAND, fontWeight: '600' },
  monthLabel: { fontSize: 15, fontWeight: '700', color: '#1a1a1a' },
  dayNamesRow: {
    flexDirection: 'row', backgroundColor: '#fafafa',
    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
  },
  dayName: { flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '600', color: '#aaa' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: 8 },
  cell: { width: '14.28%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center', padding: 2 },
  dayBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  dayBtnActive: { backgroundColor: BRAND },
  dayBtnPast: { opacity: 0.3 },
  dayText: { fontSize: 13, color: '#1a1a1a', fontWeight: '500' },
  dayTextActive: { color: '#fff', fontWeight: '700' },
  dayTextPast: { color: '#ccc' },

  dateConfirm: { marginTop: 12, fontSize: 13, color: BRAND, fontWeight: '600', textAlign: 'center' },
  availabilityCard: {
    marginTop: 12,
    backgroundColor: '#f0fbfc',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#b8edf2',
  },
  availabilityText: { fontSize: 13, color: '#555', textAlign: 'center', fontWeight: '600' },
  availabilityFull: { color: '#e53935' },

  guestRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  guestBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: BRAND, alignItems: 'center', justifyContent: 'center',
  },
  guestBtnOff: { backgroundColor: '#ddd' },
  guestBtnIcon: { fontSize: 24, color: '#fff', fontWeight: '700', lineHeight: 28 },
  guestCount: { fontSize: 26, fontWeight: '800', color: '#1a1a1a', minWidth: 36, textAlign: 'center' },
  guestHint: { fontSize: 12, color: '#bbb' },
  perPersonCard: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#dff3f6',
    backgroundColor: '#f7fdfe',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  perPersonLabel: { fontSize: 13, color: '#5f6d77', fontWeight: '600' },
  perPersonValue: { fontSize: 18, color: BRAND, fontWeight: '800' },

  summary: {
    margin: 16, marginTop: 20, padding: 16,
    backgroundColor: '#fafafa', borderRadius: 14,
    borderWidth: 1, borderColor: '#eee',
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  summaryKey: { fontSize: 14, color: '#666' },
  summaryVal: { fontSize: 14, color: '#1a1a1a', fontWeight: '600' },
  totalRow: { borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 10, marginTop: 4 },
  totalKey: { fontSize: 16, fontWeight: '700', color: '#1a1a1a' },
  totalVal: { fontSize: 20, fontWeight: '800', color: BRAND },

  continueBtn: {
    marginHorizontal: 16, marginTop: 8,
    backgroundColor: BRAND, paddingVertical: 17,
    borderRadius: 14, alignItems: 'center',
  },
  continueBtnOff: { backgroundColor: '#ccc' },
  continueBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
