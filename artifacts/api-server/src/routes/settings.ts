import { Router } from "express";
import { db, siteSettingsTable, usersTable, DEFAULT_SETTINGS } from "@workspace/db";
import { eq } from "drizzle-orm";
import { getAuth } from "@clerk/express";

const ADMIN_EMAIL = "1ismaai0lll@gmail.com";
const router = Router();

// Public: get all settings (as key-value object)
router.get("/", async (req, res) => {
  try {
    const rows = await db.select().from(siteSettingsTable);
    const settings: Record<string, string> = { ...DEFAULT_SETTINGS };
    for (const row of rows) {
      settings[row.key] = row.value;
    }
    res.json(settings);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Admin only: update one or many settings
router.put("/", async (req, res) => {
  try {
    const auth = getAuth(req);
    if (!auth?.userId) return res.status(401).json({ error: "Unauthorized" });

    const user = await db.select().from(usersTable).where(eq(usersTable.clerkId, auth.userId)).limit(1);
    const isAdmin = user[0]?.email === ADMIN_EMAIL || user[0]?.role === "admin";
    if (!isAdmin) return res.status(403).json({ error: "Forbidden" });

    const updates = req.body as Record<string, string>;
    if (!updates || typeof updates !== "object") {
      return res.status(400).json({ error: "Body must be a key-value object" });
    }

    for (const [key, value] of Object.entries(updates)) {
      if (typeof value !== "string") continue;
      // Upsert each key
      const existing = await db.select().from(siteSettingsTable).where(eq(siteSettingsTable.key, key)).limit(1);
      if (existing.length > 0) {
        await db.update(siteSettingsTable)
          .set({ value, updatedAt: new Date() })
          .where(eq(siteSettingsTable.key, key));
      } else {
        await db.insert(siteSettingsTable).values({ key, value });
      }
    }

    // Return updated settings
    const rows = await db.select().from(siteSettingsTable);
    const settings: Record<string, string> = { ...DEFAULT_SETTINGS };
    for (const row of rows) {
      settings[row.key] = row.value;
    }
    res.json(settings);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Admin only: reset all settings to defaults
router.delete("/reset", async (req, res) => {
  try {
    const auth = getAuth(req);
    if (!auth?.userId) return res.status(401).json({ error: "Unauthorized" });

    const user = await db.select().from(usersTable).where(eq(usersTable.clerkId, auth.userId)).limit(1);
    const isAdmin = user[0]?.email === ADMIN_EMAIL || user[0]?.role === "admin";
    if (!isAdmin) return res.status(403).json({ error: "Forbidden" });

    await db.delete(siteSettingsTable);
    res.json(DEFAULT_SETTINGS);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
