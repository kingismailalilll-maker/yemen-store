import { Link, useLocation } from "wouter";
import { useUser } from "@clerk/react";
import { LayoutDashboard, Package, Tag, ShoppingCart, Home } from "lucide-react";
import { type ReactNode } from "react";

const ADMIN_EMAIL = "1ismaai0lll@gmail.com";

const navItems = [
  { href: "/admin", label: "لوحة التحكم", icon: LayoutDashboard },
  { href: "/admin/products", label: "المنتجات", icon: Package },
  { href: "/admin/categories", label: "الفئات", icon: Tag },
  { href: "/admin/orders", label: "الطلبات", icon: ShoppingCart },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, isLoaded, isSignedIn } = useUser();
  const [location] = useLocation();

  if (!isLoaded) return null;

  if (!isSignedIn || user?.primaryEmailAddress?.emailAddress !== ADMIN_EMAIL) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-foreground mb-2">غير مصرح بالوصول</h2>
        <p className="text-muted-foreground mb-4">لوحة التحكم متاحة للمدير فقط</p>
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
      <aside className="w-56 bg-card border-l border-card-border flex-shrink-0 hidden md:block">
        <div className="p-4">
          <div className="flex items-center gap-2 px-2 py-3 mb-4 border-b border-border">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">م</span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-foreground truncate">المدير</p>
              <p className="text-xs text-muted-foreground truncate">{user.primaryEmailAddress?.emailAddress}</p>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map(item => {
              const isActive = item.href === "/admin" ? location === "/admin" : location.startsWith(item.href);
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

            <Link href="/">
              <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer mt-4">
                <Home size={17} />
                العودة للمتجر
              </div>
            </Link>
          </nav>
        </div>
      </aside>

      {/* Mobile nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border z-40 flex">
        {navItems.map(item => {
          const isActive = item.href === "/admin" ? location === "/admin" : location.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} className="flex-1">
              <div className={`flex flex-col items-center gap-1 py-2 text-xs transition-colors ${isActive ? "text-primary" : "text-muted-foreground"}`}>
                <item.icon size={20} />
                <span>{item.label}</span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Main content */}
      <main className="flex-1 p-6 pb-20 md:pb-6 overflow-auto">
        {children}
      </main>
    </div>
  );
}
