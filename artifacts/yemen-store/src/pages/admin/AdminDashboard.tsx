import { useGetAdminStats, useGetRecentOrders } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Package, ShoppingCart, DollarSign, Clock, Tag, Users, Flag, AlertCircle } from "lucide-react";

const statusLabels: Record<string, string> = {
  pending: "قيد الانتظار",
  confirmed: "مؤكد",
  processing: "قيد المعالجة",
  shipped: "تم الشحن",
  delivered: "تم التسليم",
  cancelled: "ملغي",
};

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  confirmed: "bg-blue-100 text-blue-700",
  processing: "bg-purple-100 text-purple-700",
  shipped: "bg-indigo-100 text-indigo-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function AdminDashboard() {
  const { data: stats } = useGetAdminStats();
  const { data: recentOrders } = useGetRecentOrders();

  const statsCards = [
    { label: "المنتجات المعتمدة", value: stats?.totalProducts || 0, icon: Package, color: "text-blue-600", bg: "bg-blue-50", href: "/admin/products" },
    { label: "إجمالي الطلبات", value: stats?.totalOrders || 0, icon: ShoppingCart, color: "text-purple-600", bg: "bg-purple-50", href: "/admin/orders" },
    { label: "الإيرادات الكلية", value: `${(stats?.totalRevenue || 0).toLocaleString()} ر.ي`, icon: DollarSign, color: "text-green-600", bg: "bg-green-50" },
    { label: "طلبات معلقة", value: stats?.pendingOrders || 0, icon: Clock, color: "text-yellow-600", bg: "bg-yellow-50", href: "/admin/orders" },
    { label: "الفئات", value: stats?.totalCategories || 0, icon: Tag, color: "text-primary", bg: "bg-primary/10", href: "/admin/categories" },
    { label: "المستخدمون", value: stats?.totalUsers || 0, icon: Users, color: "text-indigo-600", bg: "bg-indigo-50", href: "/admin/users" },
    { label: "منتجات تنتظر الموافقة", value: stats?.pendingProducts || 0, icon: AlertCircle, color: "text-orange-600", bg: "bg-orange-50", href: "/admin/pending" },
    { label: "بلاغات غير محلولة", value: stats?.totalReports || 0, icon: Flag, color: "text-red-600", bg: "bg-red-50", href: "/admin/reports" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-2">لوحة التحكم الكاملة</h1>
      <p className="text-muted-foreground text-sm mb-6">مرحباً بك يا مدير يمن ستور — تحكم كامل بالموقع</p>

      {/* Alerts */}
      {(stats?.pendingProducts ?? 0) > 0 && (
        <Link href="/admin/pending">
          <div className="mb-4 bg-orange-50 border border-orange-200 rounded-xl p-4 flex items-center gap-3 cursor-pointer hover:bg-orange-100 transition-colors">
            <AlertCircle size={20} className="text-orange-600 shrink-0" />
            <div>
              <p className="font-semibold text-orange-800">منتجات تنتظر موافقتك</p>
              <p className="text-sm text-orange-600">{stats?.pendingProducts} منتج بحاجة للمراجعة والاعتماد</p>
            </div>
          </div>
        </Link>
      )}
      {(stats?.totalReports ?? 0) > 0 && (
        <Link href="/admin/reports">
          <div className="mb-4 bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3 cursor-pointer hover:bg-red-100 transition-colors">
            <Flag size={20} className="text-red-600 shrink-0" />
            <div>
              <p className="font-semibold text-red-800">بلاغات جديدة</p>
              <p className="text-sm text-red-600">{stats?.totalReports} بلاغ بحاجة للمراجعة</p>
            </div>
          </div>
        </Link>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {statsCards.map(card => {
          const content = (
            <div className={`bg-card border border-card-border rounded-xl p-4 ${card.href ? "hover:border-primary/30 cursor-pointer transition-colors" : ""}`}>
              <div className={`w-10 h-10 ${card.bg} rounded-lg flex items-center justify-center mb-3`}>
                <card.icon size={20} className={card.color} />
              </div>
              <div className="text-2xl font-bold text-foreground">{card.value}</div>
              <div className="text-xs text-muted-foreground mt-1">{card.label}</div>
            </div>
          );
          return card.href ? (
            <Link key={card.label} href={card.href}>{content}</Link>
          ) : (
            <div key={card.label}>{content}</div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <h2 className="font-bold text-foreground mb-3">إجراءات سريعة</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        <Link href="/admin/products">
          <div className="bg-primary text-white rounded-xl p-4 cursor-pointer hover:bg-primary/90 transition-colors text-center">
            <Package size={22} className="mx-auto mb-1" />
            <p className="font-bold text-sm">المنتجات</p>
          </div>
        </Link>
        <Link href="/admin/orders">
          <div className="bg-secondary/30 border border-secondary rounded-xl p-4 cursor-pointer hover:bg-secondary/50 transition-colors text-center">
            <ShoppingCart size={22} className="mx-auto mb-1 text-secondary-foreground" />
            <p className="font-bold text-sm">الطلبات</p>
          </div>
        </Link>
        <Link href="/admin/users">
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 cursor-pointer hover:bg-indigo-100 transition-colors text-center">
            <Users size={22} className="mx-auto mb-1 text-indigo-600" />
            <p className="font-bold text-sm text-indigo-800">المستخدمون</p>
          </div>
        </Link>
        <Link href="/admin/reports">
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 cursor-pointer hover:bg-red-100 transition-colors text-center">
            <Flag size={22} className="mx-auto mb-1 text-red-600" />
            <p className="font-bold text-sm text-red-800">البلاغات</p>
          </div>
        </Link>
      </div>

      {/* Recent Orders */}
      <div className="bg-card border border-card-border rounded-xl">
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h2 className="font-bold text-foreground">آخر الطلبات</h2>
          <Link href="/admin/orders" className="text-primary text-sm hover:underline">عرض الكل</Link>
        </div>
        {(recentOrders || []).length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">لا يوجد طلبات بعد</div>
        ) : (
          <div className="divide-y divide-border">
            {(recentOrders || []).slice(0, 6).map((order: any) => (
              <div key={order.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">طلب #{order.id} — {order.customerName}</p>
                  <p className="text-xs text-muted-foreground">{order.city} • {new Date(order.createdAt).toLocaleDateString("ar-SA")}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[order.status] || "bg-muted"}`}>
                    {statusLabels[order.status] || order.status}
                  </span>
                  <span className="font-bold text-primary text-sm">{order.totalAmount.toLocaleString()} ر.ي</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
