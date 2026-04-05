import { useState, useRef } from "react";
import { useUser } from "@clerk/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getApiUrl, getFileUrl } from "@/lib/api";
import { Package, Plus, CheckCircle, Clock, Trash2, Edit, ImagePlus, X } from "lucide-react";
import { Link } from "wouter";

const MAX_IMAGES = 5;

function ImageUploader({
  images,
  onChange,
}: {
  images: string[];
  onChange: (imgs: string[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const remaining = MAX_IMAGES - images.length;
    if (remaining <= 0) return;
    const selected = Array.from(files).slice(0, remaining);

    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      selected.forEach(f => fd.append("images", f));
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
      onChange([...images, ...urls]);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  };

  const remove = (i: number) => onChange(images.filter((_, idx) => idx !== i));

  return (
    <div>
      <label className="block text-sm font-medium text-foreground mb-2">
        صور المنتج <span className="text-muted-foreground text-xs">(حتى {MAX_IMAGES} صور)</span>
      </label>

      <div className="flex flex-wrap gap-3">
        {images.map((url, i) => (
          <div key={i} className="relative w-24 h-24 rounded-xl overflow-hidden border border-border group">
            <img src={getFileUrl(url)} alt="" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => remove(i)}
              className="absolute top-1 left-1 bg-black/60 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X size={12} />
            </button>
            {i === 0 && (
              <div className="absolute bottom-0 right-0 left-0 bg-primary/80 text-white text-xs text-center py-0.5">رئيسية</div>
            )}
          </div>
        ))}

        {images.length < MAX_IMAGES && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="w-24 h-24 rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center gap-1 text-muted-foreground hover:border-primary hover:text-primary transition-colors disabled:opacity-50"
          >
            {uploading ? (
              <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <ImagePlus size={22} />
                <span className="text-xs">أضف صورة</span>
              </>
            )}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={e => handleFiles(e.target.files)}
      />

      {error && <p className="text-red-600 text-xs mt-1.5">{error}</p>}
      <p className="text-xs text-muted-foreground mt-1.5">الصورة الأولى ستظهر كصورة رئيسية للمنتج</p>
    </div>
  );
}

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
    images: [] as string[],
  });

  const resetForm = () => setForm({ nameAr: "", name: "", price: "", stock: "1", categoryId: "", descriptionAr: "", images: [] });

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
        imageUrl: form.images[0] || undefined,
        images: form.images,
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
      resetForm();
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
    const imgs: string[] = product.images?.length ? product.images : product.imageUrl ? [product.imageUrl] : [];
    setForm({
      nameAr: product.nameAr || "",
      name: product.name || "",
      price: String(product.price || ""),
      stock: String(product.stock || "1"),
      categoryId: String(product.categoryId || ""),
      descriptionAr: product.descriptionAr || "",
      images: imgs,
    });
    setEditingId(product.id);
    setShowForm(true);
  };

  const mainImage = (product: any) => {
    const imgs: string[] = product.images?.length ? product.images : product.imageUrl ? [product.imageUrl] : [];
    return imgs[0] || null;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">بيع منتجاتك</h1>
          <p className="text-muted-foreground text-sm mt-1">أضف منتجاتك وسيتم نشرها بعد موافقة المدير</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditingId(null); resetForm(); }}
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

          <div className="space-y-4">
            {/* Image Uploader */}
            <ImageUploader
              images={form.images}
              onChange={imgs => setForm(f => ({ ...f, images: imgs }))}
            />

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
            </div>

            <div>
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
            {(myProducts || []).map((product: any) => {
              const img = mainImage(product);
              const allImgs: string[] = product.images?.length ? product.images : product.imageUrl ? [product.imageUrl] : [];
              return (
                <div key={product.id} className="bg-card border border-card-border rounded-xl p-4 flex items-center gap-4">
                  {img ? (
                    <div className="relative shrink-0">
                      <img src={getFileUrl(img)} alt={product.nameAr} className="w-16 h-16 object-cover rounded-lg" />
                      {allImgs.length > 1 && (
                        <span className="absolute -top-1 -right-1 bg-primary text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                          {allImgs.length}
                        </span>
                      )}
                    </div>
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
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
