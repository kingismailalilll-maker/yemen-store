import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getApiUrl } from "@/lib/api";
import { CheckCircle, XCircle, Clock, Package } from "lucide-react";
import { Link } from "wouter";

export default function AdminPending() {
  const qc = useQueryClient();

  const { data: products, isLoading } = useQuery({
    queryKey: ["pending-products"],
    queryFn: async () => {
      const res = await fetch(getApiUrl("/api/products?pending=true"), { credentials: "include" });
      if (!res.ok) throw new Error("Failed");
      return res.json() as Promise<any[]>;
    },
  });

  const approveMutation = useMutation({
    mutationFn: async (id: number) => {
      await fetch(getApiUrl(`/api/products/${id}/approve`), {
        method: "POST",
        credentials: "include",
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pending-products"] }),
  });

  const rejectMutation = useMutation({
    mutationFn: async (id: number) => {
      await fetch(getApiUrl(`/api/products/${id}`), {
        method: "DELETE",
        credentials: "include",
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pending-products"] }),
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-2">منتجات تنتظر الموافقة</h1>
      <p className="text-muted-foreground text-sm mb-6">راجع منتجات البائعين قبل نشرها في المتجر</p>

      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-4">
          {[...Array(3)].map((_, i) => <div key={i} className="h-48 bg-muted animate-pulse rounded-xl" />)}
        </div>
      ) : (products || []).length === 0 ? (
        <div className="text-center py-16">
          <Clock size={40} className="mx-auto text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground font-medium">لا يوجد منتجات تنتظر الموافقة</p>
          <p className="text-sm text-muted-foreground mt-1">كل المنتجات المقدمة تم مراجعتها</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {(products || []).map((product: any) => (
            <div key={product.id} className="bg-card border border-orange-200 rounded-xl overflow-hidden">
              <div className="flex gap-3 p-4">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.nameAr} className="w-20 h-20 object-cover rounded-lg shrink-0" />
                ) : (
                  <div className="w-20 h-20 bg-muted rounded-lg flex items-center justify-center shrink-0">
                    <Package size={28} className="text-muted-foreground" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-foreground truncate">{product.nameAr}</h3>
                  <p className="text-primary font-semibold">{product.price?.toLocaleString()} ر.ي</p>
                  {product.descriptionAr && (
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{product.descriptionAr}</p>
                  )}
                  <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                    <span>البائع: {product.sellerName || product.sellerEmail}</span>
                    <span>•</span>
                    <span>مخزون: {product.stock}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 p-3 border-t border-border bg-muted/30">
                <button
                  onClick={() => approveMutation.mutate(product.id)}
                  disabled={approveMutation.isPending}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-green-600 text-white text-sm font-bold rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                  <CheckCircle size={15} /> قبول ونشر
                </button>
                <button
                  onClick={() => {
                    if (confirm("هل تريد رفض وحذف هذا المنتج؟")) {
                      rejectMutation.mutate(product.id);
                    }
                  }}
                  disabled={rejectMutation.isPending}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-red-100 text-red-700 text-sm font-bold rounded-lg hover:bg-red-200 transition-colors disabled:opacity-50"
                >
                  <XCircle size={15} /> رفض وحذف
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
