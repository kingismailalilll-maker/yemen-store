import { Router } from "express";
import { db, reviewsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { getAuth } from "@clerk/express";

const ADMIN_EMAIL = "1ismaai0lll@gmail.com";
const router = Router();

router.get("/:productId", async (req, res) => {
  try {
    const productId = Number(req.params.productId);
    const reviews = await db.select().from(reviewsTable)
      .where(eq(reviewsTable.productId, productId))
      .orderBy(reviewsTable.createdAt);

    res.json(reviews.map(r => ({
      id: r.id,
      productId: r.productId,
      userId: r.userId,
      userEmail: r.userEmail,
      userName: r.userName,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt?.toISOString(),
    })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:productId", async (req, res) => {
  try {
    const auth = getAuth(req);
    if (!auth?.userId) return res.status(401).json({ error: "يجب تسجيل الدخول للتقييم" });

    const productId = Number(req.params.productId);
    const { rating, comment } = req.body;
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: "التقييم يجب أن يكون بين 1 و 5" });
    }

    // Get user info
    const user = await db.select().from(usersTable)
      .where(eq(usersTable.clerkId, auth.userId)).limit(1);

    // Check if user already reviewed this product
    const existing = await db.select().from(reviewsTable)
      .where(eq(reviewsTable.productId, productId))
      .then(rows => rows.find(r => r.userId === auth.userId));

    if (existing) {
      // Update existing review
      const [updated] = await db.update(reviewsTable)
        .set({ rating, comment })
        .where(eq(reviewsTable.id, existing.id))
        .returning();
      return res.status(201).json({ ...updated, createdAt: updated.createdAt?.toISOString() });
    }

    const [review] = await db.insert(reviewsTable).values({
      productId,
      userId: auth.userId,
      userEmail: user[0]?.email,
      userName: user[0]?.name,
      rating,
      comment,
    }).returning();

    res.status(201).json({ ...review, createdAt: review.createdAt?.toISOString() });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/delete/:id", async (req, res) => {
  try {
    const auth = getAuth(req);
    if (!auth?.userId) return res.status(401).json({ error: "Unauthorized" });

    const user = await db.select().from(usersTable).where(eq(usersTable.clerkId, auth.userId)).limit(1);
    const isAdmin = user[0]?.email === ADMIN_EMAIL || user[0]?.role === "admin";
    if (!isAdmin) return res.status(403).json({ error: "Forbidden" });

    await db.delete(reviewsTable).where(eq(reviewsTable.id, Number(req.params.id)));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
