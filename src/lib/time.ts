export const KARACHI_TIME_ZONE = "Asia/Karachi";
export const KARACHI_OFFSET_MINUTES = 5 * 60;

export type KarachiDateParts = {
  year: number;
  month: number;
  day: number;
};

function partsFormatter(): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: KARACHI_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

export function toUtcTimestamp(value: Date | string | number): Date {
  const date = value instanceof Date ? new Date(value) : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError("Invalid date value");
  }
  return date;
}

export function getKarachiDateParts(
  value: Date | string | number
): KarachiDateParts {
  const date = toUtcTimestamp(value);
  const parts = partsFormatter().formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);

  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
  };
}

function utcInstantForKarachiParts(
  parts: KarachiDateParts,
  hour = 0,
  minute = 0,
  second = 0,
  millisecond = 0
): Date {
  return new Date(
    Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      hour,
      minute,
      second,
      millisecond
    ) - KARACHI_OFFSET_MINUTES * 60_000
  );
}

export function startOfKarachiDay(
  value: Date | string | number
): Date {
  return utcInstantForKarachiParts(getKarachiDateParts(value));
}

export function endOfKarachiDay(
  value: Date | string | number
): Date {
  const start = startOfKarachiDay(value);
  return new Date(start.getTime() + 24 * 60 * 60_000 - 1);
}

export function startOfKarachiMonth(
  value: Date | string | number
): Date {
  const parts = getKarachiDateParts(value);
  return utcInstantForKarachiParts({
    year: parts.year,
    month: parts.month,
    day: 1,
  });
}

export function formatInKarachi(
  value: Date | string | number,
  locale = "en-PK",
  options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }
): string {
  return new Intl.DateTimeFormat(locale, {
    ...options,
    timeZone: KARACHI_TIME_ZONE,
  }).format(toUtcTimestamp(value));
}
