import express from "express";
import translationRouter from "./translation";
import adminCouponsRouter from "./coupons";
import adminShippingAddressesRouter from "./shipping-addresses";
import adminPassportsRouter from "./passports";
import adminOrdersRouter from "./orders";
import adminUsersRouter from "./users";
import adminCustomersRouter from "./customers";
import adminInvoicesRouter from "./invoices";
import adminUrgencyRouter from "./urgency";
import adminClubRouter from "./club";
import adminContactMessagesRouter from "./contact-messages";

const adminRouter = express.Router();

adminRouter.use("/translation", translationRouter);
adminRouter.use("/coupons", adminCouponsRouter);
adminRouter.use("/shipping-addresses", adminShippingAddressesRouter);
adminRouter.use("/passports", adminPassportsRouter);
adminRouter.use("/orders", adminOrdersRouter);
adminRouter.use("/users", adminUsersRouter);
adminRouter.use("/customers", adminCustomersRouter);
adminRouter.use("/invoices", adminInvoicesRouter);
adminRouter.use("/urgency", adminUrgencyRouter);
adminRouter.use("/club", adminClubRouter);
adminRouter.use("/contact-messages", adminContactMessagesRouter);

export default adminRouter;
