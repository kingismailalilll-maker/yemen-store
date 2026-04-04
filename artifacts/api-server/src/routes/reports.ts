import { Router } from "express";
import { db, reportsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { getAuth } from "@clerk/express";

const ADMIN_EMAIL = "1ismaai0lll@gmail.com";
const router = Router();

router.get("/", async (req, res) => {
  try {
    const auth = getAuth(req);
    if (!auth?.userId) return res.status(401).json({ error: "Unauthorized" });

    const user = await db.select().from(usersTable).where(eq(usersTable.clerkId, auth.userId)).limit(1);
    const isAdmin = user[0]?.email === ADMIN_EMAIL || user[0]?.role === "admin";
    if (!isAdmin) return res.status(403).json({ error: "Forbidden" });

    const reports = await db.select().from(reportsTable).orderBy(reportsTable.createdAt);
    res.json(reports.map(r => ({ ...r, createdAt: r.createdAt?.toISOString() })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const auth = getAuth(req);
    if (!auth?.userId) return res.status(401).json({ error: "يجب تسجيل الدخول للإبلاغ" });

    const { productId, reason, details } = req.body;
    if (!productId || !reason) return res.status(400).json({ error: "بيانات ناقصة" });

    const user = await db.select().from(usersTable).where(eq(usersTable.clerkId, auth.userId)).limit(1);

    const [report] = await db.insert(reportsTable).values({
      productId,
      userId: auth.userId,
      userEmail: user[0]?.email,
      reason,
      details,
    }).returning();

    res.status(201).json({ ...report, createdAt: report.createdAt?.toISOString() });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:id/resolve", async (req, res) => {
  try {
    const auth = getAuth(req);
    if (!auth?.userId) return res.status(401).json({ error: "Unauthorized" });

    const user = await db.select().from(usersTable).where(eq(usersTable.clerkId, auth.userId)).limit(1);
    const isAdmin = user[0]?.email === ADMIN_EMAIL || user[0]?.role === "admin";
    if (!isAdmin) return res.status(403).json({ error: "Forbidden" });

    const [report] = await db.update(reportsTable)
      .set({ resolved: true })
      .where(eq(reportsTable.id, Number(req.params.id)))
      .returning();

    res.json({ ...report, createdAt: report.createdAt?.toISOString() });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
