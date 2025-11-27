import { 
  startOfDay, endOfDay, subDays, addDays, 
  startOfWeek, endOfWeek, subWeeks, addWeeks,
  startOfMonth, endOfMonth, subMonths, addMonths,
  startOfQuarter, endOfQuarter, subQuarters, addQuarters,
  setHours,
  formatDistanceToNow, format, isToday, isYesterday, isThisWeek, isThisYear
} from "date-fns";
import { vi, enUS } from 'date-fns/locale';

export type DateFormatMode = 'normal' | 'human';

export const formatDateFriendly = (date: Date | string | null | undefined, mode: DateFormatMode = 'normal', localeCode: string = 'en'): string => {
  if (!date) return '';
  const d = new Date(date);
  const locale = localeCode === 'vi' ? vi : enUS;

  if (mode === 'normal') {
      return format(d, 'yyyy-MM-dd HH:mm:ss');
  }

  // Human-friendly logic
  const now = new Date();
  const diffInSeconds = (now.getTime() - d.getTime()) / 1000;

  // Future dates
  if (diffInSeconds < 0) {
     return format(d, 'PPP HH:mm', { locale });
  }

  // Just now (within 1 minute)
  if (diffInSeconds < 60) {
      return localeCode === 'vi' ? 'Vừa xong' : 'Just now';
  }

  // Today
  if (isToday(d)) {
      return formatDistanceToNow(d, { addSuffix: true, locale });
  }

  // Yesterday
  if (isYesterday(d)) {
      return localeCode === 'vi' 
          ? `Hôm qua lúc ${format(d, 'HH:mm')}`
          : `Yesterday at ${format(d, 'HH:mm')}`;
  }

  // This week
  if (isThisWeek(d)) {
      return format(d, 'EEEE HH:mm', { locale });
  }

  // This year
  if (isThisYear(d)) {
      return format(d, 'MMM d, HH:mm', { locale });
  }

  // Older
  return format(d, 'PPP', { locale });
};

export const getDateRange = (range: string = 'today', shift: string = 'all') => {
  const now = new Date();
  let start = startOfDay(now);
  let end = endOfDay(now);

  switch (range) {
    case 'yesterday':
      start = startOfDay(subDays(now, 1));
      end = endOfDay(subDays(now, 1));
      break;
    case 'tomorrow':
      start = startOfDay(addDays(now, 1));
      end = endOfDay(addDays(now, 1));
      break;
    case 'this-week':
      start = startOfWeek(now, { weekStartsOn: 1 });
      end = endOfWeek(now, { weekStartsOn: 1 });
      break;
    case 'last-week':
      const lastWeek = subWeeks(now, 1);
      start = startOfWeek(lastWeek, { weekStartsOn: 1 });
      end = endOfWeek(lastWeek, { weekStartsOn: 1 });
      break;
    case 'next-week':
      const nextWeek = addWeeks(now, 1);
      start = startOfWeek(nextWeek, { weekStartsOn: 1 });
      end = endOfWeek(nextWeek, { weekStartsOn: 1 });
      break;
    case 'this-month':
      start = startOfMonth(now);
      end = endOfMonth(now);
      break;
    case 'last-month':
      const lastMonth = subMonths(now, 1);
      start = startOfMonth(lastMonth);
      end = endOfMonth(lastMonth);
      break;
    case 'next-month':
      const nextMonth = addMonths(now, 1);
      start = startOfMonth(nextMonth);
      end = endOfMonth(nextMonth);
      break;
    case 'this-quarter':
      start = startOfQuarter(now);
      end = endOfQuarter(now);
      break;
    case 'last-quarter':
      const lastQuarter = subQuarters(now, 1);
      start = startOfQuarter(lastQuarter);
      end = endOfQuarter(lastQuarter);
      break;
    case 'next-quarter':
      const nextQuarter = addQuarters(now, 1);
      start = startOfQuarter(nextQuarter);
      end = endOfQuarter(nextQuarter);
      break;
    case 'today':
    default:
      break;
  }

  if (['today', 'yesterday', 'tomorrow'].includes(range) && shift !== 'all') {
    if (shift === 'morning') {
      start = setHours(start, 8);
      end = setHours(start, 12);
    } else if (shift === 'afternoon') {
      start = setHours(start, 12);
      end = setHours(start, 17);
    } else if (shift === 'evening') {
      start = setHours(start, 17);
      end = setHours(start, 21);
    }
  }

  return { start: start.toISOString(), end: end.toISOString() };
};
