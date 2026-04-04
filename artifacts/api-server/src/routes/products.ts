import { Router } from "express";
import { db, productsTable, categoriesTable } from "@workspace/db";
import { eq, and, ilike, sql } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import { CreateProductBody, UpdateProductBody } from "@workspace/api-zod";

const router = Router();

const formatProduct = (p: any, category?: any) => ({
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
      .where(and(eq(productsTable.featured, true), eq(productsTable.active, true)))
      .limit(8);

    res.json(products.map(r => formatProduct(r.product, r.category)));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/", async (req, res) => {
  try {
    const { categoryId, search, featured } = req.query;

    let query = db.select({
      product: productsTable,
      category: categoriesTable,
    })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id));

    const conditions: any[] = [eq(productsTable.active, true)];

    if (categoryId) {
      conditions.push(eq(productsTable.categoryId, Number(categoryId)));
    }
    if (search) {
      conditions.push(ilike(productsTable.nameAr, `%${search}%`));
    }
    if (featured === "true") {
      conditions.push(eq(productsTable.featured, true));
    }

    const products = await query.where(and(...conditions)).orderBy(productsTable.id);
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
      featured: parsed.data.featured ?? false,
      active: parsed.data.active ?? true,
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
    res.json(formatProduct(result.product, result.category));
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
    const parsed = UpdateProductBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error });

    const updateData: any = {};
    if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
    if (parsed.data.nameAr !== undefined) updateData.nameAr = parsed.data.nameAr;
    if (parsed.data.description !== undefined) updateData.description = parsed.data.description;
    if (parsed.data.descriptionAr !== undefined) updateData.descriptionAr = parsed.data.descriptionAr;
    if (parsed.data.price !== undefined) updateData.price = String(parsed.data.price);
    if (parsed.data.originalPrice !== undefined) updateData.originalPrice = String(parsed.data.originalPrice);
    if (parsed.data.imageUrl !== undefined) updateData.imageUrl = parsed.data.imageUrl;
    if (parsed.data.images !== undefined) updateData.images = parsed.data.images;
    if (parsed.data.categoryId !== undefined) updateData.categoryId = parsed.data.categoryId;
    if (parsed.data.stock !== undefined) updateData.stock = parsed.data.stock;
    if (parsed.data.featured !== undefined) updateData.featured = parsed.data.featured;
    if (parsed.data.active !== undefined) updateData.active = parsed.data.active;

    const [product] = await db.update(productsTable).set(updateData).where(eq(productsTable.id, id)).returning();
    if (!product) return res.status(404).json({ error: "Not found" });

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
    await db.delete(productsTable).where(eq(productsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
