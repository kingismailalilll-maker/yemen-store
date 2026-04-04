import { Link } from "wouter";
import { useCart } from "@/lib/cartContext";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";

export default function CartPage() {
  const { items, updateQuantity, removeItem, totalPrice, totalItems } = useCart();

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <ShoppingBag size={80} className="mx-auto text-muted-foreground/20 mb-6" />
        <h2 className="text-xl font-bold text-foreground mb-2">سلتك فارغة</h2>
        <p className="text-muted-foreground mb-6">لم تضف أي منتجات بعد</p>
        <Link href="/store">
          <button className="px-6 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-colors">
            تسوق الآن
          </button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/store" className="text-muted-foreground hover:text-primary">
          <ArrowRight size={20} />
        </Link>
        <h1 className="text-2xl font-bold text-foreground">سلة التسوق ({totalItems})</h1>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Items */}
        <div className="md:col-span-2 space-y-4">
          {items.map(item => (
            <div key={item.productId} className="flex items-center gap-4 bg-card border border-card-border rounded-xl p-4">
              <div className="w-20 h-20 bg-muted rounded-lg overflow-hidden flex-shrink-0">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.nameAr} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ShoppingBag size={24} className="text-muted-foreground" />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-foreground truncate">{item.nameAr}</h3>
                <p className="text-primary font-bold">{item.price.toLocaleString()} ر.ي</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-border hover:bg-muted transition-colors"
                >
                  <Minus size={14} />
                </button>
                <span className="w-8 text-center font-semibold">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-border hover:bg-muted transition-colors"
                >
                  <Plus size={14} />
                </button>
              </div>

              <div className="text-left">
                <p className="font-bold text-foreground">{(item.price * item.quantity).toLocaleString()} ر.ي</p>
                <button
                  onClick={() => removeItem(item.productId)}
                  className="text-red-500 hover:text-red-600 mt-1"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="bg-card border border-card-border rounded-xl p-6 h-fit">
          <h2 className="text-lg font-bold text-foreground mb-4">ملخص الطلب</h2>
          <div className="space-y-3 mb-6">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">المجموع الفرعي</span>
              <span>{totalPrice.toLocaleString()} ر.ي</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">التوصيل</span>
              <span className="text-green-600">مجاني</span>
            </div>
            <div className="border-t border-border pt-3 flex justify-between font-bold">
              <span>الإجمالي</span>
              <span className="text-primary text-lg">{totalPrice.toLocaleString()} ر.ي</span>
            </div>
          </div>
          <Link href="/checkout">
            <button className="w-full py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-colors">
              إتمام الشراء
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
