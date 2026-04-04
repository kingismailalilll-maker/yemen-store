import { useParams, Link } from "wouter";
import { useGetProduct } from "@workspace/api-client-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ShoppingBag, ArrowRight, Star, Flag, CheckCircle } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/lib/cartContext";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@clerk/react";
import { getApiUrl } from "@/lib/api";

const reportReasons = [
  { value: "fake", label: "منتج وهمي" },
  { value: "inappropriate", label: "محتوى غير لائق" },
  { value: "wrong_price", label: "سعر مضلل" },
  { value: "spam", label: "إعلان مزعج" },
  { value: "other", label: "أخرى" },
];

function StarRating({ value, onChange }: { value: number; onChange?: (v: number) => void }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          type="button"
          onClick={() => onChange?.(star)}
          onMouseEnter={() => onChange && setHovered(star)}
          onMouseLeave={() => onChange && setHovered(0)}
          className={onChange ? "cursor-pointer" : "cursor-default"}
        >
          <Star
            size={20}
            className={`transition-colors ${
              star <= (hovered || value) ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const productId = Number(id);
  const { data: product, isLoading } = useGetProduct(productId);
  const { addItem, items } = useCart();
  const { toast } = useToast();
  const { user, isSignedIn } = useUser();
  const qc = useQueryClient();

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] = useState("fake");
  const [reportDetails, setReportDetails] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [reportSubmitted, setReportSubmitted] = useState(false);

  const { data: reviews } = useQuery({
    queryKey: ["reviews", productId],
    queryFn: async () => {
      const res = await fetch(getApiUrl(`/api/reviews/${productId}`));
      return res.json() as Promise<any[]>;
    },
    enabled: !!productId,
  });

  const reviewMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(getApiUrl(`/api/reviews/${productId}`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ rating: reviewRating, comment: reviewComment }),
      });
      if (!res.ok) throw new Error("فشل في إضافة التقييم");
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["reviews", productId] });
      setReviewSubmitted(true);
      setShowReviewForm(false);
      toast({ title: "تم إضافة تقييمك", description: "شكراً على تقييمك!" });
    },
  });

  const reportMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(getApiUrl("/api/reports"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ productId, reason: reportReason, details: reportDetails }),
      });
      if (!res.ok) throw new Error("فشل في إرسال البلاغ");
      return res.json();
    },
    onSuccess: () => {
      setReportSubmitted(true);
      setShowReportForm(false);
      toast({ title: "تم إرسال البلاغ", description: "سيتم مراجعته من قبل المدير" });
    },
  });

  const cartItem = items.find(i => i.productId === productId);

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

  const avgRating = reviews && reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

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
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mt-2 mb-3">{product.nameAr}</h1>

          {/* Rating summary */}
          {reviews && reviews.length > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <StarRating value={Math.round(avgRating)} />
              <span className="text-sm font-semibold text-foreground">{avgRating.toFixed(1)}</span>
              <span className="text-sm text-muted-foreground">({reviews.length} تقييم)</span>
            </div>
          )}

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

          {product.sellerName && (
            <p className="text-sm text-muted-foreground mb-4">
              البائع: <span className="font-medium text-foreground">{product.sellerName}</span>
            </p>
          )}

          <div className="mb-6">
            <span className={`text-sm font-medium px-3 py-1 rounded-full ${
              product.stock > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
            }`}>
              {product.stock > 0 ? `متوفر (${product.stock} قطعة)` : "نفذت الكمية"}
            </span>
          </div>

          {product.stock > 0 && (
            <div className="flex items-center gap-3 mb-4">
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
            <p className="text-sm text-primary mb-4">في سلتك: {cartItem.quantity} قطعة</p>
          )}

          {/* Actions for signed-in users */}
          <div className="flex gap-3 flex-wrap">
            {isSignedIn && !reviewSubmitted && (
              <button
                onClick={() => setShowReviewForm(!showReviewForm)}
                className="flex items-center gap-1.5 px-4 py-2 bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-xl text-sm font-medium hover:bg-yellow-100 transition-colors"
              >
                <Star size={15} /> قيّم هذا المنتج
              </button>
            )}
            {isSignedIn && !reportSubmitted && (
              <button
                onClick={() => setShowReportForm(!showReportForm)}
                className="flex items-center gap-1.5 px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-xl text-sm font-medium hover:bg-red-100 transition-colors"
              >
                <Flag size={15} /> إبلاغ عن المنتج
              </button>
            )}
            {reportSubmitted && (
              <span className="flex items-center gap-1.5 px-4 py-2 bg-green-50 text-green-700 rounded-xl text-sm">
                <CheckCircle size={15} /> تم إرسال البلاغ
              </span>
            )}
          </div>

          {/* Review form */}
          {showReviewForm && (
            <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <h4 className="font-bold text-foreground mb-3">تقييمك للمنتج</h4>
              <div className="mb-3">
                <p className="text-sm text-muted-foreground mb-1">التقييم</p>
                <StarRating value={reviewRating} onChange={setReviewRating} />
              </div>
              <textarea
                value={reviewComment}
                onChange={e => setReviewComment(e.target.value)}
                placeholder="اكتب تعليقك هنا (اختياري)..."
                rows={3}
                className="w-full px-3 py-2 border border-border rounded-xl bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
              />
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => reviewMutation.mutate()}
                  disabled={reviewMutation.isPending}
                  className="px-5 py-2 bg-primary text-white font-bold rounded-xl text-sm hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  {reviewMutation.isPending ? "جاري الإرسال..." : "إرسال التقييم"}
                </button>
                <button onClick={() => setShowReviewForm(false)} className="px-4 py-2 bg-muted rounded-xl text-sm">إلغاء</button>
              </div>
            </div>
          )}

          {/* Report form */}
          {showReportForm && (
            <div className="mt-4 bg-red-50 border border-red-200 rounded-xl p-4">
              <h4 className="font-bold text-foreground mb-3">إبلاغ عن المنتج</h4>
              <div className="mb-3">
                <p className="text-sm font-medium text-foreground mb-1">سبب البلاغ</p>
                <select
                  value={reportReason}
                  onChange={e => setReportReason(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-xl bg-background text-sm focus:outline-none"
                >
                  {reportReasons.map(r => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
              </div>
              <textarea
                value={reportDetails}
                onChange={e => setReportDetails(e.target.value)}
                placeholder="تفاصيل إضافية (اختياري)..."
                rows={2}
                className="w-full px-3 py-2 border border-border rounded-xl bg-background text-sm focus:outline-none resize-none"
              />
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => reportMutation.mutate()}
                  disabled={reportMutation.isPending}
                  className="px-5 py-2 bg-red-600 text-white font-bold rounded-xl text-sm hover:bg-red-700 transition-colors disabled:opacity-50"
                >
                  {reportMutation.isPending ? "جاري الإرسال..." : "إرسال البلاغ"}
                </button>
                <button onClick={() => setShowReportForm(false)} className="px-4 py-2 bg-muted rounded-xl text-sm">إلغاء</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-12">
        <h2 className="text-xl font-bold text-foreground mb-4">
          التقييمات والتعليقات ({reviews?.length || 0})
        </h2>

        {!reviews || reviews.length === 0 ? (
          <div className="bg-card border border-card-border rounded-xl p-8 text-center">
            <Star size={32} className="mx-auto text-muted-foreground/30 mb-2" />
            <p className="text-muted-foreground">لا يوجد تقييمات بعد. كن أول من يقيّم هذا المنتج!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((review: any) => (
              <div key={review.id} className="bg-card border border-card-border rounded-xl p-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                    <span className="text-primary text-sm font-bold">{review.userName?.[0] || "م"}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-foreground">{review.userName || "مستخدم"}</p>
                    <p className="text-xs text-muted-foreground">{new Date(review.createdAt).toLocaleDateString("ar-SA")}</p>
                  </div>
                  <div className="mr-auto">
                    <StarRating value={review.rating} />
                  </div>
                </div>
                {review.comment && (
                  <p className="text-muted-foreground text-sm leading-relaxed">{review.comment}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
