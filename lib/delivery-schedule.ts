export const DELIVERY_SLOTS = [
  { value: "10:00-11:00", label: "10 – 11 am" },
  { value: "13:00-14:00", label: "1 – 2 pm" },
  { value: "16:00-17:00", label: "4 – 5 pm" },
] as const;

export type DeliveryTimeSlot =
  (typeof DELIVERY_SLOTS)[number]["value"];

function getDhakaCalendarDate(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";

  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function getDeliveryDateOptions(now = new Date()): string[] {
  const [year, month, day] = getDhakaCalendarDate(now)
    .split("-")
    .map(Number);

  return Array.from({ length: 5 }, (_, index) =>
    new Date(Date.UTC(year, month - 1, day + index + 5))
      .toISOString()
      .slice(0, 10),
  );
}

export function formatDeliveryDate(value: string): string {
  const date = new Date(`${value.slice(0, 10)}T00:00:00.000Z`);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function getDeliverySlotLabel(value: string): string {
  return DELIVERY_SLOTS.find((slot) => slot.value === value)?.label ?? value;
}
