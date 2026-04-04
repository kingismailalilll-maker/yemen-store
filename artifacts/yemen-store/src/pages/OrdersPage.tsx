import { useListOrders } from "@workspace/api-client-react";
import { useUser } from "@clerk/react";
import { Link } from "wouter";
import { Package, LogIn } from "lucide-react";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  confirmed: "bg-blue-100 text-blue-700",
  processing: "bg-purple-100 text-purple-700",
  shipped: "bg-indigo-100 text-indigo-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

const statusLabels: Record<string, string> = {
  pending: "قيد الانتظار",
  confirmed: "مؤكد",
  processing: "قيد المعالجة",
  shipped: "تم الشحن",
  delivered: "تم التسليم",
  cancelled: "ملغي",
};

export default function OrdersPage() {
  const { isSignedIn, isLoaded } = useUser();
  const { data: orders, isLoading } = useListOrders({ query: { enabled: !!isSignedIn } });

  if (!isLoaded) return null;

  if (!isSignedIn) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <LogIn size={60} className="mx-auto text-primary/30 mb-6" />
        <h2 className="text-xl font-bold text-foreground mb-2">سجل دخولك لعرض طلباتك</h2>
        <Link href="/sign-in">
          <button className="mt-4 px-6 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-colors">
            تسجيل الدخول
          </button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-foreground mb-6">طلباتي</h1>

      {isLoading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => <div key={i} className="h-32 bg-muted rounded-xl animate-pulse" />)}
        </div>
      ) : (orders || []).length === 0 ? (
        <div className="text-center py-20">
          <Package size={60} className="mx-auto text-muted-foreground/20 mb-4" />
          <p className="text-muted-foreground mb-4">لا توجد طلبات بعد</p>
          <Link href="/store">
            <button className="px-6 py-3 bg-primary text-white font-bold rounded-xl">تسوق الآن</button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {(orders || []).map((order: any) => (
            <div key={order.id} className="bg-card border border-card-border rounded-xl p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-bold text-foreground">طلب #{order.id}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {new Date(order.createdAt).toLocaleDateString("ar-SA", { year: "numeric", month: "long", day: "numeric" })}
                  </p>
                </div>
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${statusColors[order.status] || "bg-muted"}`}>
                  {statusLabels[order.status] || order.status}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                {(order.items || []).slice(0, 3).map((item: any, idx: number) => (
                  <div key={idx} className="flex items-center gap-3 text-sm">
                    <div className="w-8 h-8 bg-muted rounded overflow-hidden flex-shrink-0">
                      {item.productImage && <img src={item.productImage} alt={item.productNameAr} className="w-full h-full object-cover" />}
                    </div>
                    <span className="text-muted-foreground flex-1 truncate">{item.productNameAr}</span>
                    <span className="text-foreground font-medium">× {item.quantity}</span>
                  </div>
                ))}
                {(order.items || []).length > 3 && (
                  <p className="text-xs text-muted-foreground">+{order.items.length - 3} منتجات أخرى</p>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-border pt-4">
                <span className="text-sm text-muted-foreground">المدينة: {order.city}</span>
                <span className="font-bold text-primary">{order.totalAmount.toLocaleString()} ر.ي</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
