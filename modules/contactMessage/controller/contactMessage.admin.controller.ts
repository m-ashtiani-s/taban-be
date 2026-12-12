import { validationResult } from "express-validator";
import { Request, Response } from "express";
import ControllerBase from "../../../shared/base/controller.base";
import { ControllerError } from "../../../types/controllerError.type";
import AdminContactMessageService from "../service/contactMessage.admin.service";
import { ContactMessageFilters } from "../dto/contactMessageFilters.dto";
import { ContactMessageStatus, ContactMessageSubject } from "../model/contactMessage.model";

const adminContactMessageService = new AdminContactMessageService();

export default class AdminContactMessageController extends ControllerBase {
	getContactMessages = async (req: Request, res: Response) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) return this.showValidationErrors(res, errors);
		try {
			const page = (req.query.page as string) ?? "";
			const pageSize = (req.query.pageSize as string) ?? "";
			const sortOrders = (req.query.sortOrders as string) ?? "";
			const filters: ContactMessageFilters = {
				term: (req.query.term as string) || undefined,
				status: (req.query.status as ContactMessageStatus) || undefined,
				subject: (req.query.subject as ContactMessageSubject) || undefined,
			};
			const result = await adminContactMessageService.getContactMessages(filters, page, pageSize, sortOrders);
			return res.status(200).json(result);
		} catch (error: ControllerError) {
			const statusCode = error.name === "BadRequestError" ? 400 : error.name === "NotFoundError" ? 404 : 500;
			return res.status(statusCode).json({
				field: "getContactMessages",
				success: false,
				data: null,
				message: error.message || "دریافت لیست پیام‌های تماس با خطا مواجه شد",
			});
		}
	};

	getContactMessageById = async (req: Request, res: Response) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) return this.showValidationErrors(res, errors);
		try {
			const result = await adminContactMessageService.getContactMessageById(req.params.contactMessageId);
			return res.status(200).json(result);
		} catch (error: ControllerError) {
			const statusCode = error.name === "BadRequestError" ? 400 : error.name === "NotFoundError" ? 404 : 500;
			return res.status(statusCode).json({
				field: "getContactMessageById",
				success: false,
				data: null,
				message: error.message || "دریافت پیام با خطا مواجه شد",
			});
		}
	};

	updateContactMessageStatus = async (req: Request, res: Response) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) return this.showValidationErrors(res, errors);
		try {
			const result = await adminContactMessageService.updateContactMessageStatus(req.params.contactMessageId, {
				status: req.body.status,
				adminNote: req.body.adminNote ?? undefined,
			});
			return res.status(200).json(result);
		} catch (error: ControllerError) {
			const statusCode = error.name === "BadRequestError" ? 400 : error.name === "NotFoundError" ? 404 : 500;
			return res.status(statusCode).json({
				field: "updateContactMessageStatus",
				success: false,
				data: null,
				message: error.message || "تغییر وضعیت پیام با خطا مواجه شد",
			});
		}
	};
}
