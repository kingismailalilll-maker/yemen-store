import { useState } from "react";
import { useUser } from "@clerk/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getApiUrl } from "@/lib/api";
import { Package, Plus, CheckCircle, Clock, Trash2, Edit } from "lucide-react";
import { Link } from "wouter";

export default function SellPage() {
  const { user, isSignedIn, isLoaded } = useUser();
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await fetch(getApiUrl("/api/categories"));
      return res.json() as Promise<any[]>;
    },
  });

  const { data: myProducts } = useQuery({
    queryKey: ["my-products"],
    queryFn: async () => {
      const res = await fetch(getApiUrl("/api/products/my"), { credentials: "include" });
      return res.json() as Promise<any[]>;
    },
    enabled: isSignedIn,
  });

  const [form, setForm] = useState({
    nameAr: "",
    name: "",
    price: "",
    stock: "1",
    categoryId: "",
    descriptionAr: "",
    imageUrl: "",
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      const body = {
        name: form.name || form.nameAr,
        nameAr: form.nameAr,
        description: form.descriptionAr,
        descriptionAr: form.descriptionAr,
        price: Number(form.price),
        stock: Number(form.stock),
        categoryId: form.categoryId ? Number(form.categoryId) : undefined,
        imageUrl: form.imageUrl || undefined,
      };
      const url = editingId
        ? getApiUrl(`/api/products/${editingId}`)
        : getApiUrl("/api/products");
      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "فشل في إضافة المنتج");
      }
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-products"] });
      setShowForm(false);
      setEditingId(null);
      setForm({ nameAr: "", name: "", price: "", stock: "1", categoryId: "", descriptionAr: "", imageUrl: "" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await fetch(getApiUrl(`/api/products/${id}`), { method: "DELETE", credentials: "include" });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["my-products"] }),
  });

  if (!isLoaded) return null;

  if (!isSignedIn) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="text-6xl mb-4">🛍️</div>
        <h2 className="text-2xl font-bold text-foreground mb-2">بيع منتجاتك على يمن ستور</h2>
        <p className="text-muted-foreground mb-6">سجل دخولك لبدء إضافة منتجاتك للبيع</p>
        <Link href="/sign-in">
          <button className="px-8 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-colors">
            تسجيل الدخول
          </button>
        </Link>
      </div>
    );
  }

  const startEdit = (product: any) => {
    setForm({
      nameAr: product.nameAr || "",
      name: product.name || "",
      price: String(product.price || ""),
      stock: String(product.stock || "1"),
      categoryId: String(product.categoryId || ""),
      descriptionAr: product.descriptionAr || "",
      imageUrl: product.imageUrl || "",
    });
    setEditingId(product.id);
    setShowForm(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">بيع منتجاتك</h1>
          <p className="text-muted-foreground text-sm mt-1">أضف منتجاتك وسيتم نشرها بعد موافقة المدير</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditingId(null); setForm({ nameAr: "", name: "", price: "", stock: "1", categoryId: "", descriptionAr: "", imageUrl: "" }); }}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-colors"
        >
          <Plus size={18} /> إضافة منتج جديد
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-card border border-card-border rounded-2xl p-6 mb-6">
          <h2 className="text-lg font-bold text-foreground mb-4">
            {editingId ? "تعديل المنتج" : "إضافة منتج جديد"}
          </h2>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">اسم المنتج بالعربية *</label>
              <input
                type="text"
                value={form.nameAr}
                onChange={e => setForm(f => ({ ...f, nameAr: e.target.value }))}
                placeholder="مثال: عسل سدر يمني"
                className="w-full px-4 py-2.5 border border-border rounded-xl bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">اسم المنتج بالإنجليزية</label>
              <input
                type="text"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Sidr Honey"
                className="w-full px-4 py-2.5 border border-border rounded-xl bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">السعر (ر.ي) *</label>
              <input
                type="number"
                value={form.price}
                onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                placeholder="5000"
                min={0}
                className="w-full px-4 py-2.5 border border-border rounded-xl bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">الكمية المتوفرة *</label>
              <input
                type="number"
                value={form.stock}
                onChange={e => setForm(f => ({ ...f, stock: e.target.value }))}
                min={1}
                className="w-full px-4 py-2.5 border border-border rounded-xl bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">الفئة</label>
              <select
                value={form.categoryId}
                onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))}
                className="w-full px-4 py-2.5 border border-border rounded-xl bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="">اختر الفئة (اختياري)</option>
                {(categories || []).map((cat: any) => (
                  <option key={cat.id} value={cat.id}>{cat.nameAr}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">رابط صورة المنتج</label>
              <input
                type="url"
                value={form.imageUrl}
                onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))}
                placeholder="https://..."
                className="w-full px-4 py-2.5 border border-border rounded-xl bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1">وصف المنتج</label>
              <textarea
                value={form.descriptionAr}
                onChange={e => setForm(f => ({ ...f, descriptionAr: e.target.value }))}
                placeholder="اكتب وصفاً تفصيلياً للمنتج..."
                rows={3}
                className="w-full px-4 py-2.5 border border-border rounded-xl bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
              />
            </div>
          </div>

          {submitMutation.isError && (
            <p className="text-red-600 text-sm mt-3">{(submitMutation.error as Error).message}</p>
          )}

          <div className="flex gap-3 mt-5">
            <button
              onClick={() => submitMutation.mutate()}
              disabled={!form.nameAr || !form.price || submitMutation.isPending}
              className="flex-1 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {submitMutation.isPending ? "جاري الحفظ..." : editingId ? "حفظ التعديلات" : "إرسال المنتج للمراجعة"}
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="px-6 py-3 bg-muted text-foreground font-medium rounded-xl hover:bg-muted/80 transition-colors"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}

      {/* My Products */}
      <div>
        <h2 className="font-bold text-foreground mb-4">منتجاتي ({(myProducts || []).length})</h2>

        {(myProducts || []).length === 0 ? (
          <div className="text-center py-16 bg-card border border-card-border rounded-2xl">
            <Package size={40} className="mx-auto text-muted-foreground/40 mb-3" />
            <p className="font-medium text-muted-foreground">لم تضف أي منتجات بعد</p>
            <p className="text-sm text-muted-foreground mt-1">ابدأ ببيع منتجاتك على يمن ستور</p>
          </div>
        ) : (
          <div className="space-y-3">
            {(myProducts || []).map((product: any) => (
              <div key={product.id} className="bg-card border border-card-border rounded-xl p-4 flex items-center gap-4">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.nameAr} className="w-16 h-16 object-cover rounded-lg shrink-0" />
                ) : (
                  <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center shrink-0">
                    <Package size={24} className="text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground truncate">{product.nameAr}</h3>
                  <p className="text-primary font-bold">{product.price?.toLocaleString()} ر.ي</p>
                  <div className="flex items-center gap-2 mt-1">
                    {product.approved ? (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle size={11} /> منشور
                      </span>
                    ) : (
                      <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Clock size={11} /> قيد المراجعة
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground">مخزون: {product.stock}</span>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => startEdit(product)}
                    className="p-2 rounded-lg bg-muted text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => { if (confirm("حذف هذا المنتج؟")) deleteMutation.mutate(product.id); }}
                    className="p-2 rounded-lg bg-muted text-muted-foreground hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
