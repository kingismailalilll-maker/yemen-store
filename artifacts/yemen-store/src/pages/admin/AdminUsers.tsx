import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getApiUrl } from "@/lib/api";
import { Users, CheckCircle, XCircle, Trash2, Package, ShoppingCart, ShieldCheck, Ban } from "lucide-react";

function useUsers() {
  return useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const res = await fetch(getApiUrl("/api/users"), { credentials: "include" });
      if (!res.ok) throw new Error("Failed");
      return res.json() as Promise<any[]>;
    },
  });
}

export default function AdminUsers() {
  const { data: users, isLoading } = useUsers();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");

  const verifyMutation = useMutation({
    mutationFn: async ({ id, value }: { id: number; value: boolean }) => {
      await fetch(getApiUrl(`/api/users/${id}/verify`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ value }),
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-users"] }),
  });

  const banMutation = useMutation({
    mutationFn: async ({ id, value }: { id: number; value: boolean }) => {
      await fetch(getApiUrl(`/api/users/${id}/ban`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ value }),
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-users"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await fetch(getApiUrl(`/api/users/${id}`), {
        method: "DELETE",
        credentials: "include",
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-users"] }),
  });

  const filtered = (users || []).filter(u =>
    !search || u.email?.toLowerCase().includes(search.toLowerCase()) || u.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-2">إدارة المستخدمين</h1>
      <p className="text-muted-foreground text-sm mb-6">تحكم كامل بحسابات الزوار والبائعين</p>

      <div className="mb-4">
        <input
          type="text"
          placeholder="ابحث بالاسم أو البريد الإلكتروني..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full md:w-80 px-4 py-2 border border-border rounded-xl bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm"
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 bg-muted animate-pulse rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <Users size={40} className="mx-auto text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground">لا يوجد مستخدمون مسجلون بعد</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((user: any) => (
            <div key={user.id} className={`bg-card border border-card-border rounded-xl p-4 ${user.banned ? "opacity-60" : ""}`}>
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3 min-w-0">
                  {user.imageUrl ? (
                    <img src={user.imageUrl} alt={user.name} className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-primary font-bold text-sm">{user.name?.[0] || "؟"}</span>
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-foreground truncate">{user.name || "بدون اسم"}</p>
                      {user.verified && (
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <ShieldCheck size={11} /> موثق
                        </span>
                      )}
                      {user.banned && (
                        <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">محظور</span>
                      )}
                      {user.role === "admin" && (
                        <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">مدير</span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{user.email}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Package size={11} /> {user.productCount} منتج</span>
                      <span className="flex items-center gap-1"><ShoppingCart size={11} /> {user.orderCount} طلب</span>
                      <span>انضم: {new Date(user.createdAt).toLocaleDateString("ar-SA")}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() => verifyMutation.mutate({ id: user.id, value: !user.verified })}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      user.verified
                        ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    {user.verified ? <><CheckCircle size={13} /> موثق</> : <><CheckCircle size={13} /> توثيق</>}
                  </button>

                  {user.role !== "admin" && (
                    <>
                      <button
                        onClick={() => banMutation.mutate({ id: user.id, value: !user.banned })}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          user.banned
                            ? "bg-green-100 text-green-700 hover:bg-green-200"
                            : "bg-orange-100 text-orange-700 hover:bg-orange-200"
                        }`}
                      >
                        {user.banned ? <><XCircle size={13} /> رفع الحظر</> : <><Ban size={13} /> حظر</>}
                      </button>

                      <button
                        onClick={() => {
                          if (confirm(`هل أنت متأكد من حذف حساب ${user.name || user.email}؟ سيتم حذف كل منتجاته أيضاً`)) {
                            deleteMutation.mutate(user.id);
                          }
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-100 text-red-700 hover:bg-red-200 transition-colors"
                      >
                        <Trash2 size={13} /> حذف
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
