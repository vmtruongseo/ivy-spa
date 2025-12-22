export const getLocalizedText = (
    field: string | { vi: string; en: string } | null | undefined,
    locale: string = 'vi'
): string => {
    if (!field) return '';
    if (typeof field === 'string') return field;
    // If locale preference is available, try it, otherwise fallback to 'vi' then 'en'
    if (locale === 'en') return field.en || field.vi || '';
    return field.vi || field.en || '';
};
