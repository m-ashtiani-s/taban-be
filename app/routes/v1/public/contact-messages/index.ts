import express from "express";
import ContactMessageController from "../../../../../modules/contactMessage/controller/contactMessage.controller";
import ContactMessageValidation from "../../../../../modules/contactMessage/validation/contactMessage.validation";

const publicContactMessagesRouter = express.Router();
const contactMessageController = new ContactMessageController();

publicContactMessagesRouter.post("/otp/send", ContactMessageValidation.sendOtp, contactMessageController.sendOtp);
publicContactMessagesRouter.post("/", ContactMessageValidation.createContactMessage, contactMessageController.createContactMessage);

export default publicContactMessagesRouter;
