import { Router, type IRouter } from "express";
import healthRouter from "./health";
import categoriesRouter from "./categories";
import productsRouter from "./products";
import ordersRouter from "./orders";
import adminRouter from "./admin";
import reviewsRouter from "./reviews";
import reportsRouter from "./reports";
import usersRouter from "./users";
import settingsRouter from "./settings";
import uploadRouter from "./upload";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/categories", categoriesRouter);
router.use("/products", productsRouter);
router.use("/orders", ordersRouter);
router.use("/admin", adminRouter);
router.use("/reviews", reviewsRouter);
router.use("/reports", reportsRouter);
router.use("/users", usersRouter);
router.use("/settings", settingsRouter);
router.use("/upload", uploadRouter);

export default router;
