import { Link } from "wouter";
import { useGetFeaturedProducts, useListCategories } from "@workspace/api-client-react";
import { ShoppingBag, Truck, Shield, Phone } from "lucide-react";
import { useSiteSettings } from "@/lib/siteSettings";

function ProductCard({ product }: { product: any }) {
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  return (
    <Link href={`/product/${product.id}`}>
      <div className="group bg-card border border-card-border rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer">
        <div className="relative aspect-square bg-muted overflow-hidden">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.nameAr} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-secondary/10">
              <ShoppingBag size={40} className="text-primary/30" />
            </div>
          )}
          {hasDiscount && (
            <span className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">خصم</span>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-foreground text-sm mb-1 line-clamp-2">{product.nameAr}</h3>
          {product.categoryNameAr && <p className="text-xs text-muted-foreground mb-2">{product.categoryNameAr}</p>}
          <div className="flex items-center gap-2">
            <span className="font-bold text-primary">{product.price.toLocaleString()} ر.ي</span>
            {hasDiscount && <span className="text-xs text-muted-foreground line-through">{product.originalPrice?.toLocaleString()} ر.ي</span>}
          </div>
        </div>
      </div>
    </Link>
  );
}

function CategoryCard({ category }: { category: any }) {
  return (
    <Link href={`/store?category=${category.id}`}>
      <div className="group relative bg-gradient-to-br from-primary to-primary/70 rounded-xl p-6 text-white cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-secondary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        {category.imageUrl && (
          <img src={category.imageUrl} alt={category.nameAr} className="absolute inset-0 w-full h-full object-cover opacity-20 group-hover:opacity-30 transition-opacity" />
        )}
        <div className="relative z-10">
          <h3 className="text-lg font-bold">{category.nameAr}</h3>
          {category.description && <p className="text-sm text-white/80 mt-1 line-clamp-2">{category.description}</p>}
        </div>
      </div>
    </Link>
  );
}

export default function HomePage() {
  const { data: featured, isLoading: featuredLoading } = useGetFeaturedProducts();
  const { data: categories, isLoading: categoriesLoading } = useListCategories();
  const { settings } = useSiteSettings();

  const heroTitle = settings.hero_title || "يمن ستور";
  const heroSubtitle = settings.hero_subtitle || "اكتشف أجود المنتجات اليمنية الأصيلة.";
  const heroBtnShop = settings.hero_btn_shop || "تسوق الآن";
  const heroBtnContact = settings.hero_btn_contact || "تواصل معنا";
  const heroBgImage = settings.hero_bg_image || "";
  const siteName = settings.site_name || "يمن ستور";
  const whatsapp = (settings.contact_whatsapp || "+967776836799").replace(/\D/g, "");
  const email = settings.contact_email || "1ismaai0lll@gmail.com";

  return (
    <div>
      {/* Hero Section */}
      <section
        className="relative text-white overflow-hidden"
        style={{
          background: heroBgImage
            ? `url(${heroBgImage}) center/cover no-repeat`
            : `linear-gradient(135deg, hsl(${settings.hero_bg_color || settings.color_primary || "156 80% 25%"}) 0%, hsl(${settings.color_primary || "156 80% 25%"} / 0.7) 100%)`,
        }}
      >
        {!heroBgImage && (
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-10 left-10 w-64 h-64 bg-secondary rounded-full blur-3xl" />
            <div className="absolute bottom-10 right-10 w-96 h-96 bg-white rounded-full blur-3xl" />
          </div>
        )}
        {heroBgImage && <div className="absolute inset-0 bg-black/40" />}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              {heroTitle}
            </h1>
            <p className="text-xl text-white/90 mb-8 leading-relaxed">{heroSubtitle}</p>
            <div className="flex flex-wrap gap-4">
              <Link href="/store">
                <button className="px-8 py-4 bg-secondary text-foreground font-bold rounded-xl hover:bg-secondary/90 transition-colors shadow-lg">
                  {heroBtnShop}
                </button>
              </Link>
              <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">
                <button className="px-8 py-4 bg-white/20 text-white font-bold rounded-xl hover:bg-white/30 transition-colors border border-white/30">
                  {heroBtnContact}
                </button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Truck, title: "توصيل سريع", desc: "نوصل لجميع مناطق اليمن" },
              { icon: Shield, title: "منتجات موثوقة", desc: "جودة مضمونة 100%" },
              { icon: Phone, title: "دعم على مدار الساعة", desc: "نحن هنا لمساعدتك دائماً" },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-center gap-4 p-6 bg-card border border-card-border rounded-xl">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon size={24} className="text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">{title}</h3>
                  <p className="text-sm text-muted-foreground">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-foreground">تصفح حسب الفئة</h2>
          <Link href="/store" className="text-primary hover:underline text-sm font-medium">عرض الكل</Link>
        </div>
        {categoriesLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <div key={i} className="h-28 bg-muted rounded-xl animate-pulse" />)}
          </div>
        ) : (categories || []).length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p>لا توجد فئات بعد — قم بإضافتها من لوحة التحكم</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {(categories || []).map((cat: any) => <CategoryCard key={cat.id} category={cat} />)}
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-muted/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground">منتجات مميزة</h2>
            <Link href="/store" className="text-primary hover:underline text-sm font-medium">عرض الكل</Link>
          </div>
          {featuredLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {[1,2,3,4].map(i => <div key={i} className="h-64 bg-muted rounded-xl animate-pulse" />)}
            </div>
          ) : (featured || []).length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <ShoppingBag size={40} className="mx-auto mb-3 opacity-30" />
              <p>لا توجد منتجات مميزة بعد</p>
              <Link href="/store" className="mt-3 inline-block text-primary hover:underline text-sm">تصفح المتجر</Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {(featured || []).map((p: any) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-primary/5 to-secondary/10 border border-primary/20 rounded-2xl p-8 md:p-12 text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">تواصل معنا</h2>
          <p className="text-muted-foreground mb-8">نحن هنا لمساعدتك في أي وقت. تواصل معنا عبر واتساب أو البريد الإلكتروني</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-3 px-6 py-3 bg-green-500 text-white rounded-xl font-semibold hover:bg-green-600 transition-colors">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              واتساب: {settings.contact_whatsapp || "+967 776 836 799"}
            </a>
            <a href={`mailto:${email}`}
              className="flex items-center gap-3 px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-colors">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                <polyline points="22,6 12,13 2,6"/>
              </svg>
              {email}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
