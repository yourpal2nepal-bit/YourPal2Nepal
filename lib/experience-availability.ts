export type ExperienceAvailabilityRange = {
  starts_on: string;
  ends_on: string | null;
  is_open?: boolean | null;
  note?: string | null;
};

type ExperienceAvailabilityRecord = {
  is_available?: boolean | null;
  available_from?: string | null;
  available_until?: string | null;
};

function toDateOnly(value: string | null | undefined): Date | null {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function rangeContainsDate(date: Date, range: ExperienceAvailabilityRange): boolean {
  if (range.is_open === false) return false;
  const rangeStart = toDateOnly(range.starts_on);
  if (!rangeStart) return false;
  const rangeEnd = toDateOnly(range.ends_on);
  return date >= rangeStart && (!rangeEnd || date <= rangeEnd);
}

export function isDateBookableForExperience(
  experience: ExperienceAvailabilityRecord | null | undefined,
  date: Date,
  ranges: ExperienceAvailabilityRange[] = []
): boolean {
  if (!experience) return false;
  if (experience.is_available === false) return false;

  const day = startOfDay(date);
  if (ranges.length > 0) {
    return ranges.some((range) => rangeContainsDate(day, range));
  }

  const availableFrom = toDateOnly(experience.available_from);
  const availableUntil = toDateOnly(experience.available_until);
  const withinStart = !availableFrom || day >= availableFrom;
  const withinEnd = !availableUntil || day <= availableUntil;
  return withinStart && withinEnd;
}

export function hasUpcomingBookableDate(
  experience: ExperienceAvailabilityRecord | null | undefined,
  ranges: ExperienceAvailabilityRange[] = [],
  fromDate: Date = new Date()
): boolean {
  if (!experience || experience.is_available === false) return false;
  const start = startOfDay(fromDate);

  if (ranges.length > 0) {
    return ranges.some((range) => {
      if (range.is_open === false) return false;
      const rangeStart = toDateOnly(range.starts_on);
      const rangeEnd = toDateOnly(range.ends_on);
      if (!rangeStart) return false;
      return !rangeEnd || rangeEnd >= start || rangeStart >= start;
    });
  }

  const availableUntil = toDateOnly(experience.available_until);
  if (availableUntil && availableUntil < start) return false;
  return true;
}

export function getRangeSummary(
  ranges: ExperienceAvailabilityRange[],
  fallbackFrom?: string | null,
  fallbackUntil?: string | null
): string {
  if (ranges.length > 0) {
    const top = ranges.slice(0, 2).map((range) => {
      const start = range.starts_on;
      const end = range.ends_on || "open ended";
      return `${start} to ${end}`;
    });
    if (ranges.length > 2) {
      top.push(`+${ranges.length - 2} more`);
    }
    return top.join(" | ");
  }

  if (fallbackFrom || fallbackUntil) {
    return `${fallbackFrom || "now"} to ${fallbackUntil || "open ended"}`;
  }
  return "Always open";
}
