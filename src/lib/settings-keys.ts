/**
 * Settings keys the admin panel manages. Anything outside this whitelist is
 * rejected on PUT so arbitrary rows can't be injected into website_settings.
 * Shared by /api/admin/settings and the admin settings page.
 */
export const SETTING_KEYS = [
  "logo",
  "phone",
  "phone2",
  "whatsapp",
  "email",
  "address_en",
  "address_ar",
  "hours_en",
  "hours_ar",
  "facebook",
  "instagram",
  "twitter",
  "youtube",
  "tiktok",
  "linkedin",
  "map_embed",
] as const;
