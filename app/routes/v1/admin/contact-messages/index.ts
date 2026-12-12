import express from "express";
import AdminContactMessageController from "../../../../../modules/contactMessage/controller/contactMessage.admin.controller";
import ContactMessageValidation from "../../../../../modules/contactMessage/validation/contactMessage.validation";

const adminContactMessagesRouter = express.Router();
const adminContactMessageController = new AdminContactMessageController();

adminContactMessagesRouter.get("/", ContactMessageValidation.getContactMessages, adminContactMessageController.getContactMessages);
adminContactMessagesRouter.get(
	"/:contactMessageId",
	ContactMessageValidation.contactMessageId,
	adminContactMessageController.getContactMessageById
);
adminContactMessagesRouter.put(
	"/:contactMessageId/status",
	ContactMessageValidation.contactMessageId,
	ContactMessageValidation.updateContactMessageStatus,
	adminContactMessageController.updateContactMessageStatus
);

export default adminContactMessagesRouter;
