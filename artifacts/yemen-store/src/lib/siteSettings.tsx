import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getApiUrl } from "@/lib/api";

export type SiteSettings = Record<string, string>;

const DEFAULT_SETTINGS: SiteSettings = {
  site_name: "يمن ستور",
  site_logo_text: "ي",
  site_logo_url: "",
  color_primary: "156 80% 25%",
  color_secondary: "35 90% 55%",
  color_background: "40 33% 98%",
  color_foreground: "160 20% 15%",
  color_card: "0 0% 100%",
  hero_title: "يمن ستور",
  hero_subtitle: "اكتشف أجود المنتجات اليمنية الأصيلة — من العسل والبهارات إلى الملابس التقليدية والإلكترونيات.",
  hero_btn_shop: "تسوق الآن",
  hero_btn_contact: "تواصل معنا",
  hero_bg_image: "",
  hero_bg_color: "156 80% 25%",
  footer_desc: "متجرك الإلكتروني الأول في اليمن. منتجات يمنية أصيلة بجودة عالية وخدمة مميزة.",
  contact_whatsapp: "+967 776 836 799",
  contact_email: "1ismaai0lll@gmail.com",
  contact_address: "اليمن",
  font_family: "Cairo",
  border_radius: "0.75rem",
};

interface SiteSettingsContextValue {
  settings: SiteSettings;
  isLoading: boolean;
  refetch: () => void;
  updateSettings: (updates: SiteSettings) => Promise<void>;
  resetSettings: () => Promise<void>;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  isLoading: true,
  refetch: () => {},
  updateSettings: async () => {},
  resetSettings: async () => {},
});

function applySettingsToDOM(settings: SiteSettings) {
  const root = document.documentElement;

  const set = (key: string, value: string) => root.style.setProperty(key, value);

  if (settings.color_primary) set("--primary", settings.color_primary);
  if (settings.color_secondary) {
    set("--secondary", settings.color_secondary);
    set("--accent", settings.color_secondary);
  }
  if (settings.color_background) set("--background", settings.color_background);
  if (settings.color_foreground) {
    set("--foreground", settings.color_foreground);
    set("--card-foreground", settings.color_foreground);
  }
  if (settings.color_card) set("--card", settings.color_card);
  if (settings.border_radius) set("--radius", settings.border_radius);
  if (settings.font_family) {
    set("--app-font-sans", `'${settings.font_family}', sans-serif`);
    // Load font dynamically if not Cairo
    if (settings.font_family !== "Cairo") {
      const existing = document.getElementById("dynamic-font-link");
      if (existing) existing.remove();
      const link = document.createElement("link");
      link.id = "dynamic-font-link";
      link.rel = "stylesheet";
      link.href = `https://fonts.googleapis.com/css2?family=${settings.font_family.replace(/ /g, "+")}:wght@400;600;700;800&display=swap`;
      document.head.appendChild(link);
    }
  }
}

export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSettings = async () => {
    try {
      const res = await fetch(getApiUrl("/api/settings"));
      if (res.ok) {
        const data = await res.json();
        const merged = { ...DEFAULT_SETTINGS, ...data };
        setSettings(merged);
        applySettingsToDOM(merged);
      }
    } catch {}
    setIsLoading(false);
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const updateSettings = async (updates: SiteSettings) => {
    const res = await fetch(getApiUrl("/api/settings"), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(updates),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "فشل في حفظ الإعدادات");
    }
    const data = await res.json();
    const merged = { ...DEFAULT_SETTINGS, ...data };
    setSettings(merged);
    applySettingsToDOM(merged);
  };

  const resetSettings = async () => {
    const res = await fetch(getApiUrl("/api/settings/reset"), {
      method: "DELETE",
      credentials: "include",
    });
    if (res.ok) {
      setSettings(DEFAULT_SETTINGS);
      applySettingsToDOM(DEFAULT_SETTINGS);
    }
  };

  return (
    <SiteSettingsContext.Provider value={{ settings, isLoading, refetch: fetchSettings, updateSettings, resetSettings }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
