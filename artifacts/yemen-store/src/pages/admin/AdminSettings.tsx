import { useState, useEffect, useRef } from "react";
import { useSiteSettings } from "@/lib/siteSettings";
import { useToast } from "@/hooks/use-toast";
import { Save, RotateCcw, Palette, Type, Image, Phone, Layout, Eye, Upload } from "lucide-react";
import { Link } from "wouter";
import { getApiUrl, getFileUrl } from "@/lib/api";

const FONTS = ["Cairo", "Tajawal", "Amiri", "Noto Sans Arabic", "Readex Pro"];
const RADII = [
  { label: "حاد", value: "0px" },
  { label: "خفيف", value: "0.375rem" },
  { label: "متوسط", value: "0.75rem" },
  { label: "دائري", value: "1.25rem" },
  { label: "بيضاوي", value: "2rem" },
];

// Convert HSL string "H S% L%" to hex for color input
function hslToHex(hsl: string): string {
  try {
    const parts = hsl.trim().split(/\s+/);
    if (parts.length < 3) return "#16a34a";
    const h = Number(parts[0]);
    const s = Number(parts[1].replace("%", "")) / 100;
    const l = Number(parts[2].replace("%", "")) / 100;
    const a = s * Math.min(l, 1 - l);
    const f = (n: number) => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color).toString(16).padStart(2, "0");
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  } catch { return "#16a34a"; }
}

// Convert hex to HSL string "H S% L%"
function hexToHsl(hex: string): string {
  try {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        case b: h = ((r - g) / d + 4) / 6; break;
      }
    }
    return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
  } catch { return "156 80% 25%"; }
}

function ColorPicker({ label, settingKey, value, onChange }: { label: string; settingKey: string; value: string; onChange: (key: string, v: string) => void }) {
  const hexVal = hslToHex(value);
  return (
    <div className="flex items-center justify-between p-3 bg-background border border-border rounded-xl">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg border border-border shadow-sm" style={{ backgroundColor: hexVal }} />
        <span className="text-sm font-medium text-foreground">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground hidden sm:block">{value}</span>
        <input
          type="color"
          value={hexVal}
          onChange={e => onChange(settingKey, hexToHsl(e.target.value))}
          className="w-10 h-8 rounded-lg border border-border cursor-pointer bg-transparent"
        />
      </div>
    </div>
  );
}

function TextInput({ label, settingKey, value, onChange, placeholder, multiline }: {
  label: string; settingKey: string; value: string;
  onChange: (k: string, v: string) => void; placeholder?: string; multiline?: boolean;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-foreground mb-1">{label}</label>
      {multiline ? (
        <textarea
          value={value}
          onChange={e => onChange(settingKey, e.target.value)}
          placeholder={placeholder}
          rows={3}
          className="w-full px-4 py-2.5 border border-border rounded-xl bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm resize-none"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={e => onChange(settingKey, e.target.value)}
          placeholder={placeholder}
          className="w-full px-4 py-2.5 border border-border rounded-xl bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm"
        />
      )}
    </div>
  );
}

function SingleImageUploader({
  label,
  settingKey,
  value,
  onChange,
  preview,
}: {
  label: string;
  settingKey: string;
  value: string;
  onChange: (key: string, v: string) => void;
  preview?: "logo" | "hero";
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("images", file);
      const res = await fetch(getApiUrl("/api/upload"), {
        method: "POST",
        credentials: "include",
        body: fd,
      });
      if (!res.ok) {
        const e = await res.json();
        throw new Error(e.error || "فشل الرفع");
      }
      const { urls } = await res.json();
      onChange(settingKey, urls[0]);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-foreground">{label}</label>
      <div className="flex gap-2 items-start flex-wrap">
        {value && (
          preview === "logo" ? (
            <img src={getFileUrl(value)} alt="logo" className="w-12 h-12 object-contain rounded-lg border border-border bg-muted" onError={e => (e.currentTarget.style.display = "none")} />
          ) : (
            <div className="rounded-xl overflow-hidden h-20 w-full bg-muted relative border border-border">
              <img src={getFileUrl(value)} alt="bg" className="w-full h-full object-cover" onError={e => (e.currentTarget.style.display = "none")} />
            </div>
          )
        )}
        <div className="flex-1 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 px-4 py-2.5 border-2 border-dashed border-border rounded-xl text-sm text-muted-foreground hover:border-primary hover:text-primary transition-colors disabled:opacity-50 w-full justify-center"
          >
            {uploading ? (
              <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            ) : (
              <Upload size={16} />
            )}
            {uploading ? "جاري الرفع..." : "رفع صورة من الجهاز"}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={e => handleFile(e.target.files?.[0] || null)}
          />
          <input
            type="text"
            value={value}
            onChange={e => onChange(settingKey, e.target.value)}
            placeholder="أو أدخل رابط الصورة..."
            className="w-full px-3 py-2 border border-border rounded-xl bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
      </div>
      {error && <p className="text-red-600 text-xs">{error}</p>}
    </div>
  );
}

type Section = "colors" | "identity" | "hero" | "contact" | "typography";

export default function AdminSettings() {
  const { settings, updateSettings, resetSettings } = useSiteSettings();
  const { toast } = useToast();
  const [local, setLocal] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState<Section>("colors");

  useEffect(() => {
    setLocal({ ...settings });
  }, [settings]);

  const set = (key: string, value: string) => {
    setLocal(prev => ({ ...prev, [key]: value }));
  };

  const save = async () => {
    setSaving(true);
    try {
      await updateSettings(local);
      toast({ title: "تم الحفظ بنجاح", description: "تم تطبيق التغييرات على الموقع فوراً" });
    } catch (err: any) {
      toast({ title: "خطأ", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const reset = async () => {
    if (!confirm("هل أنت متأكد من إعادة ضبط جميع الإعدادات للقيم الافتراضية؟")) return;
    await resetSettings();
    toast({ title: "تمت إعادة الضبط", description: "تم استعادة الإعدادات الافتراضية" });
  };

  const sections: { key: Section; label: string; icon: any }[] = [
    { key: "colors", label: "الألوان", icon: Palette },
    { key: "identity", label: "هوية الموقع", icon: Image },
    { key: "hero", label: "القسم الرئيسي", icon: Layout },
    { key: "contact", label: "التواصل", icon: Phone },
    { key: "typography", label: "الخطوط والشكل", icon: Type },
  ];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">إعدادات الموقع</h1>
          <p className="text-muted-foreground text-sm mt-0.5">تحكم كامل بمظهر ومحتوى الموقع</p>
        </div>
        <div className="flex gap-2">
          <Link href="/" target="_blank">
            <button className="flex items-center gap-1.5 px-4 py-2 bg-muted text-muted-foreground rounded-xl text-sm hover:bg-muted/80 transition-colors">
              <Eye size={15} /> معاينة
            </button>
          </Link>
          <button
            onClick={reset}
            className="flex items-center gap-1.5 px-4 py-2 bg-muted text-muted-foreground rounded-xl text-sm hover:bg-muted/80 transition-colors"
          >
            <RotateCcw size={15} /> إعادة ضبط
          </button>
          <button
            onClick={save}
            disabled={saving}
            className="flex items-center gap-1.5 px-5 py-2 bg-primary text-white font-bold rounded-xl text-sm hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            <Save size={15} /> {saving ? "جاري الحفظ..." : "حفظ التغييرات"}
          </button>
        </div>
      </div>

      {/* Section tabs */}
      <div className="flex gap-2 flex-wrap mb-6">
        {sections.map(s => (
          <button
            key={s.key}
            onClick={() => setActiveSection(s.key)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              activeSection === s.key
                ? "bg-primary text-white"
                : "bg-card border border-card-border text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            <s.icon size={15} />
            {s.label}
          </button>
        ))}
      </div>

      <div className="bg-card border border-card-border rounded-2xl p-5 space-y-4">

        {/* COLORS */}
        {activeSection === "colors" && (
          <>
            <h2 className="font-bold text-foreground mb-4 flex items-center gap-2">
              <Palette size={18} className="text-primary" /> ألوان الموقع
            </h2>
            <p className="text-sm text-muted-foreground -mt-2 mb-4">اضغط على مربع اللون لتغييره — التغييرات تظهر فوراً على الموقع بعد الحفظ</p>
            <div className="space-y-3">
              <ColorPicker label="اللون الرئيسي (Primary)" settingKey="color_primary" value={local.color_primary || "156 80% 25%"} onChange={set} />
              <ColorPicker label="اللون الثانوي (Secondary)" settingKey="color_secondary" value={local.color_secondary || "35 90% 55%"} onChange={set} />
              <ColorPicker label="لون الخلفية" settingKey="color_background" value={local.color_background || "40 33% 98%"} onChange={set} />
              <ColorPicker label="لون النصوص" settingKey="color_foreground" value={local.color_foreground || "160 20% 15%"} onChange={set} />
              <ColorPicker label="لون البطاقات" settingKey="color_card" value={local.color_card || "0 0% 100%"} onChange={set} />
            </div>

            {/* Color presets */}
            <div className="pt-2">
              <p className="text-sm font-medium text-foreground mb-3">ثيمات جاهزة</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { name: "يمن أخضر (الافتراضي)", primary: "156 80% 25%", secondary: "35 90% 55%", bg: "40 33% 98%" },
                  { name: "أزرق محيطي", primary: "210 80% 40%", secondary: "35 90% 55%", bg: "210 33% 98%" },
                  { name: "أحمر ياقوتي", primary: "0 70% 40%", secondary: "35 90% 55%", bg: "0 20% 98%" },
                  { name: "بنفسجي ملكي", primary: "270 70% 40%", secondary: "35 90% 55%", bg: "270 20% 98%" },
                  { name: "رمادي أنيق", primary: "220 15% 30%", secondary: "35 80% 55%", bg: "220 20% 97%" },
                  { name: "بني عربي", primary: "25 60% 30%", secondary: "35 90% 55%", bg: "30 30% 97%" },
                ].map(theme => (
                  <button
                    key={theme.name}
                    onClick={() => {
                      set("color_primary", theme.primary);
                      set("color_secondary", theme.secondary);
                      set("color_background", theme.bg);
                    }}
                    className="flex items-center gap-2 p-2.5 border border-border rounded-xl hover:bg-muted transition-colors text-right"
                  >
                    <div className="flex gap-1 shrink-0">
                      <div className="w-5 h-5 rounded-full" style={{ backgroundColor: hslToHex(theme.primary) }} />
                      <div className="w-5 h-5 rounded-full" style={{ backgroundColor: hslToHex(theme.secondary) }} />
                    </div>
                    <span className="text-xs font-medium text-foreground">{theme.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* IDENTITY */}
        {activeSection === "identity" && (
          <>
            <h2 className="font-bold text-foreground mb-4 flex items-center gap-2">
              <Image size={18} className="text-primary" /> هوية الموقع
            </h2>
            <div className="space-y-4">
              <TextInput label="اسم الموقع" settingKey="site_name" value={local.site_name || ""} onChange={set} placeholder="يمن ستور" />
              <TextInput label="حرف الشعار (يظهر في الدائرة)" settingKey="site_logo_text" value={local.site_logo_text || ""} onChange={set} placeholder="ي" />
              <SingleImageUploader
                label="صورة الشعار"
                settingKey="site_logo_url"
                value={local.site_logo_url || ""}
                onChange={set}
                preview="logo"
              />
            </div>
          </>
        )}

        {/* HERO */}
        {activeSection === "hero" && (
          <>
            <h2 className="font-bold text-foreground mb-4 flex items-center gap-2">
              <Layout size={18} className="text-primary" /> القسم الرئيسي (Hero)
            </h2>
            <div className="space-y-4">
              <TextInput label="العنوان الكبير" settingKey="hero_title" value={local.hero_title || ""} onChange={set} placeholder="يمن ستور" />
              <TextInput label="النص التوضيحي" settingKey="hero_subtitle" value={local.hero_subtitle || ""} onChange={set} placeholder="اكتشف..." multiline />
              <TextInput label="نص زر التسوق" settingKey="hero_btn_shop" value={local.hero_btn_shop || ""} onChange={set} placeholder="تسوق الآن" />
              <TextInput label="نص زر التواصل" settingKey="hero_btn_contact" value={local.hero_btn_contact || ""} onChange={set} placeholder="تواصل معنا" />
              <SingleImageUploader
                label="صورة خلفية القسم الرئيسي (اختياري)"
                settingKey="hero_bg_image"
                value={local.hero_bg_image || ""}
                onChange={set}
                preview="hero"
              />

              <ColorPicker label="لون خلفية Hero" settingKey="hero_bg_color" value={local.hero_bg_color || "156 80% 25%"} onChange={set} />
            </div>
          </>
        )}

        {/* CONTACT */}
        {activeSection === "contact" && (
          <>
            <h2 className="font-bold text-foreground mb-4 flex items-center gap-2">
              <Phone size={18} className="text-primary" /> معلومات التواصل
            </h2>
            <div className="space-y-4">
              <TextInput label="رقم واتساب" settingKey="contact_whatsapp" value={local.contact_whatsapp || ""} onChange={set} placeholder="+967 776 836 799" />
              <TextInput label="البريد الإلكتروني" settingKey="contact_email" value={local.contact_email || ""} onChange={set} placeholder="email@example.com" />
              <TextInput label="العنوان" settingKey="contact_address" value={local.contact_address || ""} onChange={set} placeholder="اليمن، صنعاء" />
              <TextInput label="وصف الفوتر" settingKey="footer_desc" value={local.footer_desc || ""} onChange={set} placeholder="متجرك الإلكتروني..." multiline />
            </div>
          </>
        )}

        {/* TYPOGRAPHY */}
        {activeSection === "typography" && (
          <>
            <h2 className="font-bold text-foreground mb-4 flex items-center gap-2">
              <Type size={18} className="text-primary" /> الخطوط والشكل
            </h2>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">نوع الخط</label>
                <div className="grid grid-cols-2 gap-2">
                  {FONTS.map(font => (
                    <button
                      key={font}
                      onClick={() => set("font_family", font)}
                      className={`p-3 border rounded-xl text-sm transition-colors text-right ${
                        local.font_family === font
                          ? "border-primary bg-primary/10 text-primary font-bold"
                          : "border-border hover:border-primary/50 text-foreground"
                      }`}
                      style={{ fontFamily: `'${font}', sans-serif` }}
                    >
                      {font}
                      <span className="block text-xs opacity-70 mt-0.5">أبجد هوز حطي</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">استدارة الحواف</label>
                <div className="grid grid-cols-5 gap-2">
                  {RADII.map(r => (
                    <button
                      key={r.value}
                      onClick={() => set("border_radius", r.value)}
                      className={`p-3 border transition-colors flex flex-col items-center gap-2 ${
                        local.border_radius === r.value
                          ? "border-primary bg-primary/10"
                          : "border-border hover:border-primary/50"
                      }`}
                      style={{ borderRadius: r.value }}
                    >
                      <div
                        className="w-6 h-6 bg-primary/30"
                        style={{ borderRadius: r.value }}
                      />
                      <span className="text-xs text-foreground">{r.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Floating save bar */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 md:hidden">
        <button
          onClick={save}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-3 bg-primary text-white font-bold rounded-full shadow-xl hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          <Save size={17} /> {saving ? "جاري الحفظ..." : "حفظ التغييرات"}
        </button>
      </div>
    </div>
  );
}
