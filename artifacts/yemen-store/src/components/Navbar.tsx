import { Link, useLocation } from "wouter";
import { ShoppingCart, User, LogIn, LogOut, Store } from "lucide-react";
import { useUser, useClerk, Show } from "@clerk/react";
import { useCart } from "@/lib/cartContext";
import { useSiteSettings } from "@/lib/siteSettings";

const ADMIN_EMAIL = "1ismaai0lll@gmail.com";

export default function Navbar() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const { totalItems } = useCart();
  const { settings } = useSiteSettings();
  const [, navigate] = useLocation();

  const isAdmin = user?.primaryEmailAddress?.emailAddress === ADMIN_EMAIL;
  const siteName = settings.site_name || "يمن ستور";
  const logoText = settings.site_logo_text || "ي";
  const logoUrl = settings.site_logo_url || "";

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-5">
            <Link href="/" className="flex items-center gap-2">
              {logoUrl ? (
                <img src={logoUrl} alt={siteName} className="w-8 h-8 object-contain rounded-full" />
              ) : (
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-bold">{logoText}</span>
                </div>
              )}
              <span className="text-xl font-bold text-primary">{siteName}</span>
            </Link>
            <div className="hidden md:flex items-center gap-4">
              <Link href="/store" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
                المتجر
              </Link>
              <Show when="signed-in">
                <Link href="/sell" className="text-sm font-medium text-foreground hover:text-primary transition-colors flex items-center gap-1">
                  <Store size={14} />
                  بيع منتجاتك
                </Link>
                <Link href="/orders" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
                  طلباتي
                </Link>
              </Show>
              {isAdmin && (
                <Link href="/admin" className="text-sm font-bold text-secondary hover:text-secondary/80 transition-colors bg-secondary/10 px-3 py-1 rounded-lg">
                  ⚙️ لوحة التحكم
                </Link>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/cart" className="relative p-2 rounded-lg hover:bg-muted transition-colors">
              <ShoppingCart size={20} className="text-foreground" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {totalItems}
                </span>
              )}
            </Link>

            <Show when="signed-out">
              <Link href="/sign-in" className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
                <LogIn size={15} />
                تسجيل الدخول
              </Link>
            </Show>

            <Show when="signed-in">
              <div className="flex items-center gap-2">
                {user?.imageUrl ? (
                  <img src={user.imageUrl} alt="" className="w-7 h-7 rounded-full object-cover hidden md:block" />
                ) : (
                  <div className="hidden md:flex items-center gap-1.5 text-sm text-muted-foreground">
                    <User size={16} />
                    <span className="max-w-[100px] truncate">{user?.firstName || user?.primaryEmailAddress?.emailAddress}</span>
                  </div>
                )}
                <button
                  onClick={() => signOut({ redirectUrl: "/" })}
                  className="flex items-center gap-1 p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
                  title="تسجيل الخروج"
                >
                  <LogOut size={16} />
                </button>
              </div>
            </Show>
          </div>
        </div>
      </div>

      {/* Mobile nav */}
      <div className="md:hidden border-t border-border bg-white">
        <div className="flex overflow-x-auto px-4 py-2 gap-4">
          <Link href="/store" className="text-xs font-medium text-foreground hover:text-primary whitespace-nowrap">المتجر</Link>
          <Show when="signed-in">
            <Link href="/sell" className="text-xs font-medium text-foreground hover:text-primary whitespace-nowrap">بيع منتجاتك</Link>
            <Link href="/orders" className="text-xs font-medium text-foreground hover:text-primary whitespace-nowrap">طلباتي</Link>
          </Show>
          {isAdmin && (
            <Link href="/admin" className="text-xs font-bold text-secondary whitespace-nowrap">⚙️ لوحة التحكم</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
