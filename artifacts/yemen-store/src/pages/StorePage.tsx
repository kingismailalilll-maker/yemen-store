import { useState } from "react";
import { Link, useSearch } from "wouter";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { Search, ShoppingBag, Filter } from "lucide-react";
import { useCart } from "@/lib/cartContext";
import { useToast } from "@/hooks/use-toast";

function ProductCard({ product }: { product: any }) {
  const { addItem, items } = useCart();
  const { toast } = useToast();
  const inCart = items.some(i => i.productId === product.id);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      productId: product.id,
      name: product.name,
      nameAr: product.nameAr,
      price: product.price,
      imageUrl: product.imageUrl,
    });
    toast({ title: "تمت الإضافة", description: `تمت إضافة ${product.nameAr} إلى السلة` });
  };

  return (
    <div className="group bg-card border border-card-border rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300">
      <Link href={`/product/${product.id}`}>
        <div className="relative aspect-square bg-muted overflow-hidden cursor-pointer">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.nameAr} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-secondary/10">
              <ShoppingBag size={40} className="text-primary/30" />
            </div>
          )}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <span className="text-white font-bold bg-red-500 px-3 py-1 rounded-full text-sm">نفذت الكمية</span>
            </div>
          )}
        </div>
      </Link>
      <div className="p-4">
        <Link href={`/product/${product.id}`}>
          <h3 className="font-semibold text-foreground text-sm mb-1 line-clamp-2 hover:text-primary cursor-pointer">{product.nameAr}</h3>
        </Link>
        {product.categoryNameAr && <p className="text-xs text-muted-foreground mb-2">{product.categoryNameAr}</p>}
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="font-bold text-primary">{product.price.toLocaleString()} ر.ي</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-muted-foreground line-through block">{product.originalPrice.toLocaleString()} ر.ي</span>
            )}
          </div>
          <button
            onClick={handleAdd}
            disabled={product.stock === 0}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
              inCart
                ? "bg-secondary/20 text-secondary border border-secondary"
                : "bg-primary text-white hover:bg-primary/90"
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {inCart ? "في السلة" : "أضف"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function StorePage() {
  const searchStr = useSearch();
  const urlParams = new URLSearchParams(searchStr);
  const initialCat = urlParams.get("category") ? Number(urlParams.get("category")) : undefined;

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>(initialCat);

  const { data: products, isLoading } = useListProducts({ categoryId: selectedCategory, search: search || undefined });
  const { data: categories } = useListCategories();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-foreground mb-6">المتجر</h1>

      {/* Search */}
      <div className="relative mb-6">
        <Search size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder="ابحث عن منتج..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pr-10 pl-4 py-3 border border-input rounded-xl bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        <button
          onClick={() => setSelectedCategory(undefined)}
          className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
            !selectedCategory ? "bg-primary text-white" : "bg-muted text-muted-foreground hover:bg-muted/80"
          }`}
        >
          الكل
        </button>
        {(categories || []).map((cat: any) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              selectedCategory === cat.id ? "bg-primary text-white" : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {cat.nameAr}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1,2,3,4,5,6,7,8].map(i => (
            <div key={i} className="h-64 bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (products || []).length === 0 ? (
        <div className="text-center py-20">
          <ShoppingBag size={60} className="mx-auto text-muted-foreground/30 mb-4" />
          <p className="text-muted-foreground">لا توجد منتجات في هذا القسم حالياً</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {(products || []).map((p: any) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
