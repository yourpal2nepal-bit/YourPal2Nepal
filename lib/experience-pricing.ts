export type ExperiencePriceTier = {
  min_people: number;
  max_people: number | null;
  price_per_person: number;
  is_active?: boolean | null;
};

export type EffectivePricing = {
  pricePerPerson: number;
  totalPrice: number;
  matchedTier: ExperiencePriceTier | null;
  hasTiers: boolean;
};

function normalizeTiers(tiers: ExperiencePriceTier[]) {
  return tiers
    .filter((tier) => tier.is_active !== false)
    .slice()
    .sort((a, b) => Number(a.min_people) - Number(b.min_people));
}

export function findMatchingTier(
  tiers: ExperiencePriceTier[],
  guests: number
): ExperiencePriceTier | null {
  const normalized = normalizeTiers(tiers);
  for (const tier of normalized) {
    const min = Number(tier.min_people);
    const max = tier.max_people == null ? null : Number(tier.max_people);
    if (guests >= min && (max == null || guests <= max)) {
      return tier;
    }
  }
  return null;
}

export function getEffectivePricing(
  basePricePerPerson: number | null | undefined,
  guests: number,
  tiers: ExperiencePriceTier[] = []
): EffectivePricing {
  const hasTiers = tiers.length > 0;
  const matchedTier = findMatchingTier(tiers, guests);
  const fallbackPrice = Number(basePricePerPerson ?? 0);
  const pricePerPerson = matchedTier
    ? Number(matchedTier.price_per_person)
    : fallbackPrice;

  return {
    pricePerPerson,
    totalPrice: pricePerPerson * guests,
    matchedTier,
    hasTiers,
  };
}
