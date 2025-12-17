import { TemplatePreset } from './templates/types';
import { LEGACY_PRESETS } from './templates/legacy';
import { SEASONAL_PRESETS } from './templates/seasonal';
import { COUPON_PRESETS } from './templates/coupons';

export type { TemplatePreset } from './templates/types';

export const TEMPLATE_PRESETS: TemplatePreset[] = [
    ...LEGACY_PRESETS,
    ...SEASONAL_PRESETS,
    ...COUPON_PRESETS
];

