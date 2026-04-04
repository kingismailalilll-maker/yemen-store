import { Router } from "express";
import { db, categoriesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import { CreateCategoryBody, UpdateCategoryBody } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const categories = await db.select().from(categoriesTable).orderBy(categoriesTable.id);
    res.json(categories.map(c => ({
      id: c.id,
      name: c.name,
      nameAr: c.nameAr,
      description: c.description,
      imageUrl: c.imageUrl,
      createdAt: c.createdAt?.toISOString(),
    })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const auth = getAuth(req);
    if (!auth?.userId) return res.status(401).json({ error: "Unauthorized" });

    const parsed = CreateCategoryBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error });

    const [category] = await db.insert(categoriesTable).values({
      name: parsed.data.name,
      nameAr: parsed.data.nameAr,
      description: parsed.data.description,
      imageUrl: parsed.data.imageUrl,
    }).returning();

    res.status(201).json({
      id: category.id,
      name: category.name,
      nameAr: category.nameAr,
      description: category.description,
      imageUrl: category.imageUrl,
      createdAt: category.createdAt?.toISOString(),
    });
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
    const parsed = UpdateCategoryBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error });

    const [category] = await db.update(categoriesTable)
      .set({
        name: parsed.data.name,
        nameAr: parsed.data.nameAr,
        description: parsed.data.description,
        imageUrl: parsed.data.imageUrl,
      })
      .where(eq(categoriesTable.id, id))
      .returning();

    if (!category) return res.status(404).json({ error: "Not found" });

    res.json({
      id: category.id,
      name: category.name,
      nameAr: category.nameAr,
      description: category.description,
      imageUrl: category.imageUrl,
      createdAt: category.createdAt?.toISOString(),
    });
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
    await db.delete(categoriesTable).where(eq(categoriesTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
