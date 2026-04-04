import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getApiUrl } from "@/lib/api";
import { Flag, CheckCircle, Package } from "lucide-react";
import { Link } from "wouter";

const reasonLabels: Record<string, string> = {
  fake: "منتج وهمي",
  inappropriate: "محتوى غير لائق",
  wrong_price: "سعر مضلل",
  spam: "إعلان مزعج",
  other: "أخرى",
};

export default function AdminReports() {
  const qc = useQueryClient();

  const { data: reports, isLoading } = useQuery({
    queryKey: ["admin-reports"],
    queryFn: async () => {
      const res = await fetch(getApiUrl("/api/reports"), { credentials: "include" });
      if (!res.ok) throw new Error("Failed");
      return res.json() as Promise<any[]>;
    },
  });

  const resolveMutation = useMutation({
    mutationFn: async (id: number) => {
      await fetch(getApiUrl(`/api/reports/${id}/resolve`), {
        method: "POST",
        credentials: "include",
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-reports"] }),
  });

  const pending = (reports || []).filter(r => !r.resolved);
  const resolved = (reports || []).filter(r => r.resolved);

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-2">البلاغات عن المنتجات</h1>
      <p className="text-muted-foreground text-sm mb-6">مراجعة بلاغات الزوار عن المنتجات المخالفة</p>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-muted animate-pulse rounded-xl" />)}
        </div>
      ) : pending.length === 0 && resolved.length === 0 ? (
        <div className="text-center py-16">
          <Flag size={40} className="mx-auto text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground">لا يوجد بلاغات</p>
        </div>
      ) : (
        <>
          {pending.length > 0 && (
            <>
              <h2 className="font-bold text-foreground mb-3 flex items-center gap-2">
                <span className="w-2 h-2 bg-red-500 rounded-full" />
                بلاغات تحتاج للمراجعة ({pending.length})
              </h2>
              <div className="space-y-3 mb-6">
                {pending.map((report: any) => (
                  <div key={report.id} className="bg-card border border-red-200 rounded-xl p-4">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div>
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="font-semibold text-sm text-foreground">
                            {reasonLabels[report.reason] || report.reason}
                          </span>
                          <Link href={`/product/${report.productId}`}>
                            <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full flex items-center gap-1 cursor-pointer hover:bg-primary/20">
                              <Package size={11} /> منتج #{report.productId}
                            </span>
                          </Link>
                        </div>
                        {report.details && (
                          <p className="text-sm text-muted-foreground mb-1">"{report.details}"</p>
                        )}
                        <p className="text-xs text-muted-foreground">
                          أُبلغ بواسطة: {report.userEmail} • {new Date(report.createdAt).toLocaleDateString("ar-SA")}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/product/${report.productId}`}>
                          <button className="px-3 py-1.5 text-xs bg-muted text-muted-foreground rounded-lg hover:bg-muted/80 transition-colors">
                            عرض المنتج
                          </button>
                        </Link>
                        <button
                          onClick={() => resolveMutation.mutate(report.id)}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors font-medium"
                        >
                          <CheckCircle size={13} /> تم الحل
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {resolved.length > 0 && (
            <>
              <h2 className="font-bold text-muted-foreground mb-3 flex items-center gap-2 text-sm">
                <span className="w-2 h-2 bg-green-500 rounded-full" />
                محلولة ({resolved.length})
              </h2>
              <div className="space-y-2">
                {resolved.map((report: any) => (
                  <div key={report.id} className="bg-muted/30 border border-border rounded-xl p-3 opacity-60">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-sm">{reasonLabels[report.reason] || report.reason}</span>
                        <span className="text-xs text-muted-foreground mr-2">• منتج #{report.productId}</span>
                      </div>
                      <CheckCircle size={16} className="text-green-600" />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
