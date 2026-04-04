import { useParams, Link } from "wouter";
import { useGetProduct } from "@workspace/api-client-react";
import { ShoppingBag, ArrowRight, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/lib/cartContext";
import { useToast } from "@/hooks/use-toast";

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const { data: product, isLoading } = useGetProduct(Number(id));
  const { addItem, updateQuantity, items } = useCart();
  const { toast } = useToast();
  const [qty, setQty] = useState(1);

  const cartItem = items.find(i => i.productId === Number(id));

  const handleAddToCart = () => {
    if (!product) return;
    addItem({
      productId: product.id,
      name: product.name,
      nameAr: product.nameAr,
      price: product.price,
      imageUrl: product.imageUrl,
    });
    toast({ title: "تمت الإضافة", description: `تمت إضافة ${product.nameAr} إلى السلة` });
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="aspect-square bg-muted rounded-2xl animate-pulse" />
          <div className="space-y-4">
            <div className="h-8 bg-muted rounded-lg animate-pulse" />
            <div className="h-4 bg-muted rounded-lg animate-pulse w-2/3" />
            <div className="h-10 bg-muted rounded-lg animate-pulse w-1/3" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <p className="text-muted-foreground">المنتج غير موجود</p>
        <Link href="/store" className="mt-4 inline-block text-primary">العودة للمتجر</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link href="/store" className="flex items-center gap-2 text-muted-foreground hover:text-primary mb-6 text-sm">
        <ArrowRight size={16} />
        العودة للمتجر
      </Link>

      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        {/* Image */}
        <div className="aspect-square bg-muted rounded-2xl overflow-hidden">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.nameAr} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-secondary/10">
              <ShoppingBag size={60} className="text-primary/30" />
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          {product.categoryNameAr && (
            <span className="text-sm text-primary font-medium">{product.categoryNameAr}</span>
          )}
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mt-2 mb-4">{product.nameAr}</h1>

          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl font-bold text-primary">{product.price.toLocaleString()} ر.ي</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-lg text-muted-foreground line-through">{product.originalPrice.toLocaleString()} ر.ي</span>
            )}
          </div>

          {product.descriptionAr && (
            <div className="mb-6">
              <h3 className="font-semibold text-foreground mb-2">وصف المنتج</h3>
              <p className="text-muted-foreground leading-relaxed">{product.descriptionAr}</p>
            </div>
          )}

          <div className="mb-6">
            <span className={`text-sm font-medium px-3 py-1 rounded-full ${
              product.stock > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
            }`}>
              {product.stock > 0 ? `متوفر (${product.stock} قطعة)` : "نفذت الكمية"}
            </span>
          </div>

          {product.stock > 0 && (
            <div className="flex items-center gap-4">
              <button
                onClick={handleAddToCart}
                className="flex-1 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-colors"
              >
                {cartItem ? "إضافة المزيد للسلة" : "أضف إلى السلة"}
              </button>
              <Link href="/cart">
                <button className="py-3 px-6 bg-secondary/20 text-secondary font-bold rounded-xl hover:bg-secondary/30 transition-colors border border-secondary">
                  السلة
                </button>
              </Link>
            </div>
          )}

          {cartItem && (
            <p className="text-sm text-primary mt-3">
              في سلتك: {cartItem.quantity} قطعة
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
