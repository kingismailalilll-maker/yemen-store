import { Router } from "express";
import { db, productsTable, categoriesTable, ordersTable, usersTable, reportsTable } from "@workspace/db";
import { eq, desc, count, sum } from "drizzle-orm";
import { getAuth } from "@clerk/express";

const ADMIN_EMAIL = "1ismaai0lll@gmail.com";
const router = Router();

router.get("/stats", async (req, res) => {
  try {
    const auth = getAuth(req);
    if (!auth?.userId) return res.status(401).json({ error: "Unauthorized" });

    const [productCount] = await db.select({ count: count() }).from(productsTable).where(eq(productsTable.approved, true));
    const [orderCount] = await db.select({ count: count() }).from(ordersTable);
    const [categoryCount] = await db.select({ count: count() }).from(categoriesTable);
    const [pendingCount] = await db.select({ count: count() }).from(ordersTable).where(eq(ordersTable.status, "pending"));
    const [revenueResult] = await db.select({ total: sum(ordersTable.totalAmount) }).from(ordersTable);
    const [recentCount] = await db.select({ count: count() }).from(ordersTable);
    const [userCount] = await db.select({ count: count() }).from(usersTable);
    const [pendingProductCount] = await db.select({ count: count() }).from(productsTable).where(eq(productsTable.approved, false));
    const [reportCount] = await db.select({ count: count() }).from(reportsTable).where(eq(reportsTable.resolved, false));

    res.json({
      totalProducts: productCount.count,
      totalOrders: orderCount.count,
      totalRevenue: Number(revenueResult.total || 0),
      pendingOrders: pendingCount.count,
      totalCategories: categoryCount.count,
      recentOrdersCount: recentCount.count,
      totalUsers: userCount.count,
      pendingProducts: pendingProductCount.count,
      totalReports: reportCount.count,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/recent-orders", async (req, res) => {
  try {
    const auth = getAuth(req);
    if (!auth?.userId) return res.status(401).json({ error: "Unauthorized" });

    const orders = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt)).limit(10);
    res.json(orders.map(o => ({
      id: o.id,
      userId: o.userId,
      userEmail: o.userEmail,
      customerName: o.customerName,
      phone: o.phone,
      address: o.address,
      city: o.city,
      notes: o.notes,
      status: o.status,
      totalAmount: Number(o.totalAmount),
      items: o.items || [],
      createdAt: o.createdAt?.toISOString(),
    })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
