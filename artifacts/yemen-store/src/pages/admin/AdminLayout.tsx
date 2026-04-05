import { Link, useLocation } from "wouter";
import { useUser } from "@clerk/react";
import { LayoutDashboard, Package, Tag, ShoppingCart, Home, Users, Flag, Clock, Settings } from "lucide-react";
import { type ReactNode } from "react";

const ADMIN_EMAIL = "1ismaai0lll@gmail.com";

const navItems = [
  { href: "/admin", label: "لوحة التحكم", icon: LayoutDashboard, exact: true },
  { href: "/admin/settings", label: "إعدادات الموقع", icon: Settings },
  { href: "/admin/products", label: "المنتجات", icon: Package },
  { href: "/admin/pending", label: "منتجات معلقة", icon: Clock },
  { href: "/admin/categories", label: "الفئات", icon: Tag },
  { href: "/admin/orders", label: "الطلبات", icon: ShoppingCart },
  { href: "/admin/users", label: "المستخدمون", icon: Users },
  { href: "/admin/reports", label: "البلاغات", icon: Flag },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, isLoaded, isSignedIn } = useUser();
  const [location] = useLocation();

  if (!isLoaded) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const userEmail = user?.primaryEmailAddress?.emailAddress;

  if (!isSignedIn || userEmail !== ADMIN_EMAIL) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-4xl">🔒</span>
        </div>
        <h2 className="text-xl font-bold text-foreground mb-2">غير مصرح بالوصول</h2>
        <p className="text-muted-foreground mb-2">لوحة التحكم متاحة للمدير فقط</p>
        {isSignedIn && (
          <p className="text-sm text-red-500 mb-4">حسابك الحالي: {userEmail}</p>
        )}
        {!isSignedIn && (
          <p className="text-sm text-muted-foreground mb-4">يجب تسجيل الدخول بحساب المدير</p>
        )}
        <Link href="/">
          <button className="px-6 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-colors">
            العودة للرئيسية
          </button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-64px)]">
      {/* Sidebar */}
      <aside className="w-56 bg-card border-l border-card-border flex-shrink-0 hidden md:flex flex-col">
        <div className="p-4 flex-1">
          <div className="flex items-center gap-2 px-2 py-3 mb-4 border-b border-border">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">م</span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-foreground">المدير</p>
              <p className="text-xs text-muted-foreground truncate">{userEmail}</p>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map(item => {
              const isActive = item.exact
                ? location === "/admin"
                : location.startsWith(item.href);
              return (
                <Link key={item.href} href={item.href}>
                  <div className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors cursor-pointer ${
                    isActive ? "bg-primary text-white" : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}>
                    <item.icon size={17} />
                    {item.label}
                  </div>
                </Link>
              );
            })}

            <div className="pt-2 mt-2 border-t border-border">
              <Link href="/">
                <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer">
                  <Home size={17} />
                  العودة للمتجر
                </div>
              </Link>
            </div>
          </nav>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border z-40 flex overflow-x-auto">
        {navItems.slice(0, 5).map(item => {
          const isActive = item.exact
            ? location === "/admin"
            : location.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} className="flex-1 min-w-[60px]">
              <div className={`flex flex-col items-center gap-1 py-2 text-xs transition-colors ${isActive ? "text-primary" : "text-muted-foreground"}`}>
                <item.icon size={18} />
                <span className="text-[10px] leading-tight text-center">{item.label.split(" ")[0]}</span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Main content */}
      <main className="flex-1 p-4 md:p-6 pb-24 md:pb-6 overflow-auto bg-background">
        {children}
      </main>
    </div>
  );
}
