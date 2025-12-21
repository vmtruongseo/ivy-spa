import { cookies } from 'next/headers';

export type Locale = 'en' | 'vi';

/**
 * Get the current locale from cookies for server-side use.
 * This reads the 'ivy_language' cookie set by LanguageContext.
 * Defaults to 'vi' if no cookie is set.
 */
export async function getLocale(): Promise<Locale> {
    const cookieStore = await cookies();
    const lang = cookieStore.get('ivy_language')?.value;
    return (lang === 'vi' || lang === 'en') ? lang : 'vi';
}
