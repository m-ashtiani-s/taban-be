import { validationResult } from "express-validator";
import { Request, Response } from "express";
import ControllerBase from "../../../shared/base/controller.base";
import { ControllerError } from "../../../types/controllerError.type";
import ContactMessageService from "../service/contactMessage.service";
import { CreateContactMessageDto } from "../dto/contactMessage.dto";

const contactMessageService = new ContactMessageService();

export default class ContactMessageController extends ControllerBase {
	sendOtp = async (req: Request, res: Response) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) return this.showValidationErrors(res, errors);
		try {
			const result = await contactMessageService.sendOtp(req.body.mobile as string);
			return res.status(200).json(result);
		} catch (error: ControllerError) {
			const statusCode = error.name === "BadRequestError" ? 400 : error.name === "NotFoundError" ? 404 : 500;
			return res.status(statusCode).json({
				field: "sendContactOtp",
				success: false,
				data: null,
				message: error.message || "ارسال کد تایید با خطا مواجه شد",
			});
		}
	};

	createContactMessage = async (req: Request, res: Response) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) return this.showValidationErrors(res, errors);
		try {
			const payload: CreateContactMessageDto = {
				fullName: req.body.fullName,
				mobile: req.body.mobile,
				subject: req.body.subject ?? undefined,
				message: req.body.message,
				otp: req.body.otp,
			};
			const result = await contactMessageService.createContactMessage(payload);
			return res.status(201).json(result);
		} catch (error: ControllerError) {
			const statusCode = error.name === "BadRequestError" ? 400 : error.name === "NotFoundError" ? 404 : 500;
			return res.status(statusCode).json({
				field: "createContactMessage",
				success: false,
				data: null,
				message: error.message || "ثبت پیام با خطا مواجه شد",
			});
		}
	};
}
