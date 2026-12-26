export const ENOVATE_HQ = {
  name: 'Enovate Lab HQ · Kano',
  latitude: 11.99121, // Enovate Lab HQ, Kano (Google Maps pin)
  longitude: 8.5719489,
  radiusMeters: 100,
  officeHoursLabel: '9:00 AM – 5:00 PM',
  lateHour: 9,
  lateMinute: 0,
  closeHour: 17,
  closeMinute: 0,
  lateDeductionNgn: 4000,
} as const;

export function getRemainingOfficeSeconds(now: Date = new Date()): number {
  const end = new Date(now);
  end.setHours(ENOVATE_HQ.closeHour, ENOVATE_HQ.closeMinute, 0, 0);
  return Math.floor((end.getTime() - now.getTime()) / 1000);
}

export function calculateDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000; // Earth radius in meters
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function isAfterLateThreshold(date: Date = new Date()): boolean {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  return hours > ENOVATE_HQ.lateHour || (hours === ENOVATE_HQ.lateHour && minutes > ENOVATE_HQ.lateMinute);
}

export function formatDurationHMS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

export function formatClockTime(date: Date): string {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function formatShortTime(date: Date): string {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`;
}
