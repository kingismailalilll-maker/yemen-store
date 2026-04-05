import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const siteSettingsTable = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type SiteSetting = typeof siteSettingsTable.$inferSelect;

// Default settings keys
export const SETTING_KEYS = {
  // Identity
  SITE_NAME: "site_name",
  SITE_LOGO_URL: "site_logo_url",
  SITE_LOGO_TEXT: "site_logo_text",
  SITE_FAVICON: "site_favicon",
  // Colors (HSL values like "156 80% 25%")
  COLOR_PRIMARY: "color_primary",
  COLOR_SECONDARY: "color_secondary",
  COLOR_BACKGROUND: "color_background",
  COLOR_FOREGROUND: "color_foreground",
  COLOR_CARD: "color_card",
  // Hero section
  HERO_TITLE: "hero_title",
  HERO_SUBTITLE: "hero_subtitle",
  HERO_BTN_SHOP: "hero_btn_shop",
  HERO_BTN_CONTACT: "hero_btn_contact",
  HERO_BG_IMAGE: "hero_bg_image",
  HERO_BG_COLOR: "hero_bg_color",
  // About / footer
  FOOTER_DESC: "footer_desc",
  // Contact
  CONTACT_WHATSAPP: "contact_whatsapp",
  CONTACT_EMAIL: "contact_email",
  CONTACT_ADDRESS: "contact_address",
  // Font
  FONT_FAMILY: "font_family",
  // Border radius
  BORDER_RADIUS: "border_radius",
} as const;

export const DEFAULT_SETTINGS: Record<string, string> = {
  [SETTING_KEYS.SITE_NAME]: "يمن ستور",
  [SETTING_KEYS.SITE_LOGO_TEXT]: "ي",
  [SETTING_KEYS.SITE_LOGO_URL]: "",
  [SETTING_KEYS.COLOR_PRIMARY]: "156 80% 25%",
  [SETTING_KEYS.COLOR_SECONDARY]: "35 90% 55%",
  [SETTING_KEYS.COLOR_BACKGROUND]: "40 33% 98%",
  [SETTING_KEYS.COLOR_FOREGROUND]: "160 20% 15%",
  [SETTING_KEYS.COLOR_CARD]: "0 0% 100%",
  [SETTING_KEYS.HERO_TITLE]: "يمن ستور",
  [SETTING_KEYS.HERO_SUBTITLE]: "اكتشف أجود المنتجات اليمنية الأصيلة — من العسل والبهارات إلى الملابس التقليدية والإلكترونيات.",
  [SETTING_KEYS.HERO_BTN_SHOP]: "تسوق الآن",
  [SETTING_KEYS.HERO_BTN_CONTACT]: "تواصل معنا",
  [SETTING_KEYS.HERO_BG_IMAGE]: "",
  [SETTING_KEYS.HERO_BG_COLOR]: "156 80% 25%",
  [SETTING_KEYS.FOOTER_DESC]: "متجرك الإلكتروني الأول في اليمن. منتجات يمنية أصيلة بجودة عالية وخدمة مميزة.",
  [SETTING_KEYS.CONTACT_WHATSAPP]: "+967 776 836 799",
  [SETTING_KEYS.CONTACT_EMAIL]: "1ismaai0lll@gmail.com",
  [SETTING_KEYS.CONTACT_ADDRESS]: "اليمن",
  [SETTING_KEYS.FONT_FAMILY]: "Cairo",
  [SETTING_KEYS.BORDER_RADIUS]: "0.75rem",
};
