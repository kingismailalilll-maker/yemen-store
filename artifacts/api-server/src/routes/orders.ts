import { Router } from "express";
import { db, ordersTable, productsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import { CreateOrderBody, UpdateOrderStatusBody } from "@workspace/api-zod";

const router = Router();

const ADMIN_EMAIL = "1ismaai0lll@gmail.com";

const formatOrder = (o: any) => ({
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
});

router.get("/", async (req, res) => {
  try {
    const auth = getAuth(req);
    if (!auth?.userId) return res.status(401).json({ error: "Unauthorized" });

    const sessionClaims = auth.sessionClaims as any;
    const email = sessionClaims?.email || "";

    let orders;
    if (email === ADMIN_EMAIL) {
      orders = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt));
    } else {
      orders = await db.select().from(ordersTable)
        .where(eq(ordersTable.userId, auth.userId))
        .orderBy(desc(ordersTable.createdAt));
    }

    res.json(orders.map(formatOrder));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const auth = getAuth(req);
    if (!auth?.userId) return res.status(401).json({ error: "Unauthorized" });

    const parsed = CreateOrderBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error });

    const sessionClaims = auth.sessionClaims as any;
    const email = sessionClaims?.email || "";

    const orderItems: Array<{
      id: number;
      productId: number;
      productName: string;
      productNameAr: string;
      productImage: string;
      quantity: number;
      price: number;
    }> = [];

    let total = 0;
    for (const item of parsed.data.items) {
      const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId));
      if (!product) continue;
      const price = Number(product.price);
      orderItems.push({
        id: item.productId,
        productId: item.productId,
        productName: product.name,
        productNameAr: product.nameAr,
        productImage: product.imageUrl || "",
        quantity: item.quantity,
        price,
      });
      total += price * item.quantity;
    }

    const [order] = await db.insert(ordersTable).values({
      userId: auth.userId,
      userEmail: email,
      customerName: parsed.data.customerName,
      phone: parsed.data.phone,
      address: parsed.data.address,
      city: parsed.data.city,
      notes: parsed.data.notes,
      status: "pending",
      totalAmount: String(total),
      items: orderItems,
    }).returning();

    res.status(201).json(formatOrder(order));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const auth = getAuth(req);
    if (!auth?.userId) return res.status(401).json({ error: "Unauthorized" });

    const id = Number(req.params.id);
    const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, id));
    if (!order) return res.status(404).json({ error: "Not found" });

    const sessionClaims = auth.sessionClaims as any;
    const email = sessionClaims?.email || "";
    if (email !== ADMIN_EMAIL && order.userId !== auth.userId) {
      return res.status(403).json({ error: "Forbidden" });
    }

    res.json(formatOrder(order));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const auth = getAuth(req);
    if (!auth?.userId) return res.status(401).json({ error: "Unauthorized" });

    const parsed = UpdateOrderStatusBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error });

    const id = Number(req.params.id);
    const [order] = await db.update(ordersTable)
      .set({ status: parsed.data.status })
      .where(eq(ordersTable.id, id))
      .returning();

    if (!order) return res.status(404).json({ error: "Not found" });
    res.json(formatOrder(order));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
