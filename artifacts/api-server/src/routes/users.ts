import { Router } from "express";
import { db, usersTable, productsTable, ordersTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import { getAuth } from "@clerk/express";

const ADMIN_EMAIL = "1ismaai0lll@gmail.com";
const router = Router();

async function ensureAdmin(req: any, res: any) {
  const auth = getAuth(req);
  if (!auth?.userId) { res.status(401).json({ error: "Unauthorized" }); return null; }
  const user = await db.select().from(usersTable).where(eq(usersTable.clerkId, auth.userId)).limit(1);
  const isAdmin = user[0]?.email === ADMIN_EMAIL || user[0]?.role === "admin";
  if (!isAdmin) { res.status(403).json({ error: "Forbidden" }); return null; }
  return user[0];
}

const formatUser = async (u: any) => {
  const [productCount] = await db.select({ count: count() }).from(productsTable).where(eq(productsTable.sellerId, u.clerkId));
  const [orderCount] = await db.select({ count: count() }).from(ordersTable).where(eq(ordersTable.userId, u.clerkId));
  return {
    id: u.id,
    clerkId: u.clerkId,
    email: u.email,
    name: u.name,
    imageUrl: u.imageUrl,
    verified: u.verified,
    banned: u.banned,
    role: u.role,
    createdAt: u.createdAt?.toISOString(),
    lastSeenAt: u.lastSeenAt?.toISOString(),
    productCount: productCount.count,
    orderCount: orderCount.count,
  };
};

// Register/upsert current user (called on sign-in)
router.get("/me", async (req, res) => {
  try {
    const auth = getAuth(req);
    if (!auth?.userId) return res.status(401).json({ error: "Unauthorized" });

    // Try to find user by clerkId
    const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, auth.userId)).limit(1);
    if (!user) return res.status(404).json({ error: "User not found" });

    // Update last seen
    await db.update(usersTable).set({ lastSeenAt: new Date() }).where(eq(usersTable.clerkId, auth.userId));

    res.json(await formatUser(user));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Upsert user profile (called from frontend on auth change)
router.post("/sync", async (req, res) => {
  try {
    const auth = getAuth(req);
    if (!auth?.userId) return res.status(401).json({ error: "Unauthorized" });

    const { email, name, imageUrl } = req.body;
    if (!email) return res.status(400).json({ error: "Email required" });

    const existing = await db.select().from(usersTable).where(eq(usersTable.clerkId, auth.userId)).limit(1);

    if (existing.length > 0) {
      await db.update(usersTable).set({ name, imageUrl, lastSeenAt: new Date() }).where(eq(usersTable.clerkId, auth.userId));
    } else {
      await db.insert(usersTable).values({
        clerkId: auth.userId,
        email,
        name,
        imageUrl,
        role: email === ADMIN_EMAIL ? "admin" : "user",
      });
    }

    res.json({ ok: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// List all users (admin only)
router.get("/", async (req, res) => {
  try {
    if (!await ensureAdmin(req, res)) return;

    const users = await db.select().from(usersTable).orderBy(usersTable.createdAt);
    const formatted = await Promise.all(users.map(formatUser));
    res.json(formatted);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Verify user (admin only)
router.post("/:id/verify", async (req, res) => {
  try {
    if (!await ensureAdmin(req, res)) return;
    const { value } = req.body;
    const [user] = await db.update(usersTable)
      .set({ verified: value })
      .where(eq(usersTable.id, Number(req.params.id)))
      .returning();
    res.json(await formatUser(user));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Ban user (admin only)
router.post("/:id/ban", async (req, res) => {
  try {
    if (!await ensureAdmin(req, res)) return;
    const { value } = req.body;
    const [user] = await db.update(usersTable)
      .set({ banned: value })
      .where(eq(usersTable.id, Number(req.params.id)))
      .returning();
    res.json(await formatUser(user));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete user and all their data (admin only)
router.delete("/:id", async (req, res) => {
  try {
    if (!await ensureAdmin(req, res)) return;

    const id = Number(req.params.id);
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id));
    if (!user) return res.status(404).json({ error: "Not found" });

    // Delete their products
    await db.delete(productsTable).where(eq(productsTable.sellerId, user.clerkId));
    // Delete user
    await db.delete(usersTable).where(eq(usersTable.id, id));

    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
