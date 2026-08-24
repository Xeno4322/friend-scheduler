export function formatEventDate(
  date: string,
  options?: Intl.DateTimeFormatOptions,
): string {
  return new Date(date).toLocaleDateString(
    undefined,
    options ?? {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    },
  );
}

export function combineDateAndTime(
  date: string,
  time: string,
): Date {
  const datePart = date.slice(0, 10);
  const timePart = time.slice(0, 5);

  return new Date(`${datePart}T${timePart}:00`);
}

export function getEndOfDay(date: string): Date {
  const datePart = date.slice(0, 10);

  return new Date(`${datePart}T23:59:59`);
}

export function timeToMinutes(time: string): number {
  const [hours, minutes] = time
    .slice(0, 5)
    .split(':')
    .map(Number);

  return hours * 60 + minutes;
}

export function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60)
    .toString()
    .padStart(2, '0');

  const remainingMinutes = (minutes % 60)
    .toString()
    .padStart(2, '0');

  return `${hours}:${remainingMinutes}`;
}