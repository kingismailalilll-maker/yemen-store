import { Router } from "express";
import { db, productsTable, categoriesTable, reviewsTable, usersTable } from "@workspace/db";
import { eq, and, ilike, sql, avg, count } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import { CreateProductBody } from "@workspace/api-zod";

const ADMIN_EMAIL = "1ismaai0lll@gmail.com";

const router = Router();

const formatProduct = (p: any, category?: any, avgRating?: number, reviewCount?: number) => ({
  id: p.id,
  name: p.name,
  nameAr: p.nameAr,
  description: p.description,
  descriptionAr: p.descriptionAr,
  price: Number(p.price),
  originalPrice: p.originalPrice ? Number(p.originalPrice) : undefined,
  imageUrl: p.imageUrl,
  images: p.images || [],
  categoryId: p.categoryId,
  categoryName: category?.name || p.categoryName,
  categoryNameAr: category?.nameAr || p.categoryNameAr,
  stock: p.stock,
  featured: p.featured,
  active: p.active,
  approved: p.approved,
  sellerId: p.sellerId,
  sellerEmail: p.sellerEmail,
  sellerName: p.sellerName,
  avgRating: avgRating ?? 0,
  reviewCount: reviewCount ?? 0,
  createdAt: p.createdAt?.toISOString(),
});

router.get("/featured", async (req, res) => {
  try {
    const products = await db.select({
      product: productsTable,
      category: categoriesTable,
    })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(and(eq(productsTable.featured, true), eq(productsTable.active, true), eq(productsTable.approved, true)))
      .limit(8);

    res.json(products.map(r => formatProduct(r.product, r.category)));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/my", async (req, res) => {
  try {
    const auth = getAuth(req);
    if (!auth?.userId) return res.status(401).json({ error: "Unauthorized" });

    const products = await db.select({
      product: productsTable,
      category: categoriesTable,
    })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(eq(productsTable.sellerId, auth.userId))
      .orderBy(productsTable.createdAt);

    res.json(products.map(r => formatProduct(r.product, r.category)));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/", async (req, res) => {
  try {
    const { categoryId, search, featured, pending, sellerId } = req.query;

    const conditions: any[] = [];

    if (pending === "true") {
      // Admin only — show pending products
      const auth = getAuth(req);
      if (!auth?.userId) return res.status(401).json({ error: "Unauthorized" });
      conditions.push(eq(productsTable.approved, false));
    } else if (sellerId) {
      conditions.push(eq(productsTable.sellerId, String(sellerId)));
    } else {
      conditions.push(eq(productsTable.active, true));
      conditions.push(eq(productsTable.approved, true));
    }

    if (categoryId) conditions.push(eq(productsTable.categoryId, Number(categoryId)));
    if (search) conditions.push(ilike(productsTable.nameAr, `%${search}%`));
    if (featured === "true") conditions.push(eq(productsTable.featured, true));

    const products = await db.select({
      product: productsTable,
      category: categoriesTable,
    })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(productsTable.createdAt);

    res.json(products.map(r => formatProduct(r.product, r.category)));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const auth = getAuth(req);
    if (!auth?.userId) return res.status(401).json({ error: "Unauthorized" });

    const parsed = CreateProductBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error });

    // Check if user is admin
    const user = await db.select().from(usersTable).where(eq(usersTable.clerkId, auth.userId)).limit(1);
    const isAdmin = user[0]?.email === ADMIN_EMAIL || user[0]?.role === "admin";

    const [product] = await db.insert(productsTable).values({
      name: parsed.data.name,
      nameAr: parsed.data.nameAr,
      description: parsed.data.description,
      descriptionAr: parsed.data.descriptionAr,
      price: String(parsed.data.price),
      originalPrice: parsed.data.originalPrice ? String(parsed.data.originalPrice) : null,
      imageUrl: parsed.data.imageUrl,
      images: parsed.data.images || [],
      categoryId: parsed.data.categoryId,
      stock: parsed.data.stock ?? 0,
      featured: isAdmin ? (parsed.data.featured ?? false) : false,
      active: isAdmin ? (parsed.data.active ?? true) : true,
      approved: isAdmin, // admin products are auto-approved
      sellerId: auth.userId,
      sellerEmail: user[0]?.email,
      sellerName: user[0]?.name,
    }).returning();

    res.status(201).json(formatProduct(product));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [result] = await db.select({
      product: productsTable,
      category: categoriesTable,
    })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(eq(productsTable.id, id));

    if (!result) return res.status(404).json({ error: "Not found" });

    // Get avg rating and review count
    const [ratingResult] = await db.select({
      avg: avg(reviewsTable.rating),
      count: count(reviewsTable.id),
    }).from(reviewsTable).where(eq(reviewsTable.productId, id));

    res.json(formatProduct(result.product, result.category, Number(ratingResult.avg || 0), ratingResult.count));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const auth = getAuth(req);
    if (!auth?.userId) return res.status(401).json({ error: "Unauthorized" });

    const id = Number(req.params.id);

    // Check ownership or admin
    const [existing] = await db.select().from(productsTable).where(eq(productsTable.id, id));
    if (!existing) return res.status(404).json({ error: "Not found" });

    const user = await db.select().from(usersTable).where(eq(usersTable.clerkId, auth.userId)).limit(1);
    const isAdmin = user[0]?.email === ADMIN_EMAIL || user[0]?.role === "admin";
    const isOwner = existing.sellerId === auth.userId;

    if (!isAdmin && !isOwner) return res.status(403).json({ error: "Forbidden" });

    const parsed = CreateProductBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error });

    const updateData: any = {
      name: parsed.data.name,
      nameAr: parsed.data.nameAr,
      description: parsed.data.description,
      descriptionAr: parsed.data.descriptionAr,
      price: String(parsed.data.price),
      originalPrice: parsed.data.originalPrice ? String(parsed.data.originalPrice) : null,
      imageUrl: parsed.data.imageUrl,
      images: parsed.data.images || [],
      categoryId: parsed.data.categoryId,
      stock: parsed.data.stock ?? 0,
    };
    if (isAdmin) {
      updateData.featured = parsed.data.featured ?? false;
      updateData.active = parsed.data.active ?? true;
    }

    const [product] = await db.update(productsTable).set(updateData).where(eq(productsTable.id, id)).returning();
    res.json(formatProduct(product));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const auth = getAuth(req);
    if (!auth?.userId) return res.status(401).json({ error: "Unauthorized" });

    const id = Number(req.params.id);
    const [existing] = await db.select().from(productsTable).where(eq(productsTable.id, id));
    if (!existing) return res.status(404).json({ error: "Not found" });

    const user = await db.select().from(usersTable).where(eq(usersTable.clerkId, auth.userId)).limit(1);
    const isAdmin = user[0]?.email === ADMIN_EMAIL || user[0]?.role === "admin";
    const isOwner = existing.sellerId === auth.userId;

    if (!isAdmin && !isOwner) return res.status(403).json({ error: "Forbidden" });

    await db.delete(productsTable).where(eq(productsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:id/approve", async (req, res) => {
  try {
    const auth = getAuth(req);
    if (!auth?.userId) return res.status(401).json({ error: "Unauthorized" });

    const user = await db.select().from(usersTable).where(eq(usersTable.clerkId, auth.userId)).limit(1);
    const isAdmin = user[0]?.email === ADMIN_EMAIL || user[0]?.role === "admin";
    if (!isAdmin) return res.status(403).json({ error: "Forbidden" });

    const id = Number(req.params.id);
    const [product] = await db.update(productsTable)
      .set({ approved: true, active: true })
      .where(eq(productsTable.id, id))
      .returning();

    if (!product) return res.status(404).json({ error: "Not found" });
    res.json(formatProduct(product));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
