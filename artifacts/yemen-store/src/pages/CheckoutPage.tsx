import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useUser } from "@clerk/react";
import { useCreateOrder } from "@workspace/api-client-react";
import { useCart } from "@/lib/cartContext";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, LogIn } from "lucide-react";

export default function CheckoutPage() {
  const { user, isSignedIn, isLoaded } = useUser();
  const { items, totalPrice, clearCart } = useCart();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    customerName: user?.fullName || "",
    phone: "",
    address: "",
    city: "",
    notes: "",
  });

  const createOrder = useCreateOrder();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    try {
      await createOrder.mutateAsync({
        data: {
          customerName: form.customerName,
          phone: form.phone,
          address: form.address,
          city: form.city,
          notes: form.notes || undefined,
          items: items.map(i => ({ productId: i.productId, quantity: i.quantity })),
        }
      });
      clearCart();
      setSuccess(true);
    } catch {
      toast({ title: "خطأ", description: "حدث خطأ أثناء إرسال الطلب. يرجى المحاولة مجدداً.", variant: "destructive" });
    }
  };

  if (!isLoaded) return null;

  if (!isSignedIn) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <LogIn size={60} className="mx-auto text-primary/30 mb-6" />
        <h2 className="text-xl font-bold text-foreground mb-2">يجب تسجيل الدخول أولاً</h2>
        <p className="text-muted-foreground mb-6">يرجى تسجيل الدخول لإتمام عملية الشراء</p>
        <Link href="/sign-in">
          <button className="px-6 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-colors">
            تسجيل الدخول بجوجل
          </button>
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <CheckCircle size={80} className="mx-auto text-green-500 mb-6" />
        <h2 className="text-2xl font-bold text-foreground mb-2">تم الطلب بنجاح!</h2>
        <p className="text-muted-foreground mb-6">سيتم التواصل معك قريباً لتأكيد الطلب</p>
        <div className="flex gap-3 justify-center">
          <Link href="/orders">
            <button className="px-6 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-colors">
              طلباتي
            </button>
          </Link>
          <Link href="/store">
            <button className="px-6 py-3 bg-muted text-foreground font-bold rounded-xl hover:bg-muted/80 transition-colors">
              متابعة التسوق
            </button>
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <p className="text-muted-foreground mb-4">سلتك فارغة</p>
        <Link href="/store">
          <button className="px-6 py-3 bg-primary text-white font-bold rounded-xl">تسوق الآن</button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-foreground mb-6">إتمام الطلب</h1>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <h2 className="font-bold text-lg mb-4">بيانات التوصيل</h2>

          {[
            { key: "customerName", label: "الاسم الكامل", placeholder: "محمد أحمد", required: true },
            { key: "phone", label: "رقم الهاتف", placeholder: "+967 7xx xxx xxx", required: true },
            { key: "address", label: "العنوان", placeholder: "الشارع، المنطقة", required: true },
            { key: "city", label: "المدينة", placeholder: "صنعاء، عدن، ...", required: true },
          ].map(field => (
            <div key={field.key}>
              <label className="block text-sm font-medium text-foreground mb-1">{field.label}</label>
              <input
                type="text"
                placeholder={field.placeholder}
                required={field.required}
                value={(form as any)[field.key]}
                onChange={e => setForm(prev => ({ ...prev, [field.key]: e.target.value }))}
                className="w-full px-4 py-3 border border-input rounded-xl bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
          ))}

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">ملاحظات (اختياري)</label>
            <textarea
              placeholder="أي تفاصيل إضافية..."
              value={form.notes}
              onChange={e => setForm(prev => ({ ...prev, notes: e.target.value }))}
              rows={3}
              className="w-full px-4 py-3 border border-input rounded-xl bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={createOrder.isPending}
            className="w-full py-4 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {createOrder.isPending ? "جاري الإرسال..." : "تأكيد الطلب"}
          </button>
        </form>

        {/* Order summary */}
        <div className="bg-card border border-card-border rounded-xl p-6 h-fit">
          <h2 className="font-bold text-lg mb-4">ملخص الطلب</h2>
          <div className="space-y-3 mb-6">
            {items.map(item => (
              <div key={item.productId} className="flex justify-between text-sm">
                <span className="text-muted-foreground">{item.nameAr} × {item.quantity}</span>
                <span className="font-medium">{(item.price * item.quantity).toLocaleString()} ر.ي</span>
              </div>
            ))}
          </div>
          <div className="border-t border-border pt-4 flex justify-between font-bold text-lg">
            <span>الإجمالي</span>
            <span className="text-primary">{totalPrice.toLocaleString()} ر.ي</span>
          </div>
        </div>
      </div>
    </div>
  );
}
