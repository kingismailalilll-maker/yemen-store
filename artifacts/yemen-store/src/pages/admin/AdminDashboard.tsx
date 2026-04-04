import { useGetAdminStats, useGetRecentOrders } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Package, ShoppingCart, DollarSign, Clock, Tag, TrendingUp } from "lucide-react";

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
    { label: "إجمالي المنتجات", value: stats?.totalProducts || 0, icon: Package, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "إجمالي الطلبات", value: stats?.totalOrders || 0, icon: ShoppingCart, color: "text-purple-600", bg: "bg-purple-50" },
    { label: "الإيرادات", value: `${(stats?.totalRevenue || 0).toLocaleString()} ر.ي`, icon: DollarSign, color: "text-green-600", bg: "bg-green-50" },
    { label: "طلبات معلقة", value: stats?.pendingOrders || 0, icon: Clock, color: "text-yellow-600", bg: "bg-yellow-50" },
    { label: "الفئات", value: stats?.totalCategories || 0, icon: Tag, color: "text-primary", bg: "bg-primary/10" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">لوحة التحكم</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {statsCards.map(card => (
          <div key={card.label} className="bg-card border border-card-border rounded-xl p-4">
            <div className={`w-10 h-10 ${card.bg} rounded-lg flex items-center justify-center mb-3`}>
              <card.icon size={20} className={card.color} />
            </div>
            <div className="text-2xl font-bold text-foreground">{card.value}</div>
            <div className="text-xs text-muted-foreground mt-1">{card.label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Link href="/admin/products">
          <div className="bg-primary text-white rounded-xl p-5 cursor-pointer hover:bg-primary/90 transition-colors">
            <Package size={24} className="mb-2" />
            <h3 className="font-bold">إدارة المنتجات</h3>
            <p className="text-white/70 text-sm">إضافة وتعديل وحذف المنتجات</p>
          </div>
        </Link>
        <Link href="/admin/orders">
          <div className="bg-secondary text-foreground rounded-xl p-5 cursor-pointer hover:bg-secondary/90 transition-colors">
            <ShoppingCart size={24} className="mb-2" />
            <h3 className="font-bold">إدارة الطلبات</h3>
            <p className="text-foreground/70 text-sm">متابعة وتحديث حالة الطلبات</p>
          </div>
        </Link>
        <Link href="/admin/categories">
          <div className="bg-card border border-card-border rounded-xl p-5 cursor-pointer hover:bg-muted transition-colors">
            <Tag size={24} className="text-primary mb-2" />
            <h3 className="font-bold">إدارة الفئات</h3>
            <p className="text-muted-foreground text-sm">تنظيم فئات المنتجات</p>
          </div>
        </Link>
      </div>

      {/* Recent Orders */}
      <div className="bg-card border border-card-border rounded-xl">
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h2 className="font-bold text-foreground">آخر الطلبات</h2>
          <Link href="/admin/orders" className="text-primary text-sm hover:underline">عرض الكل</Link>
        </div>
        <div className="divide-y divide-border">
          {(recentOrders || []).slice(0, 5).map((order: any) => (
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
      </div>
    </div>
  );
}
