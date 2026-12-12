import { NotFoundError } from "../../../shared/base/notFoundError.error";
import { BadRequestError } from "../../../shared/base/badRequestError.error";
import Pagination from "../../../shared/utils/pagination.util";
import { UpdateContactMessageStatusDto } from "../dto/contactMessage.dto";
import { ContactMessageFilters } from "../dto/contactMessageFilters.dto";
import { ContactMessageStatus } from "../model/contactMessage.model";
import ContactMessageRepository from "../repository/contactMessage.repository";
import ContactMessageTransform from "../transform/contactMessage.transform";

export default class AdminContactMessageService {
	private contactMessageRepository = new ContactMessageRepository();

	async getContactMessages(filters: ContactMessageFilters, page: string, pageSize: string, sortOrders: string) {
		const pagination = new Pagination({ page, pageSize, sortOrders });
		const paginated = await this.contactMessageRepository.findPaginated(filters, pagination.getOptions());
		return {
			field: "getContactMessages",
			success: true,
			message: "لیست پیام‌های تماس با موفقیت دریافت شد",
			data: new ContactMessageTransform().paginatedContactMessages(paginated),
		};
	}

	/** باز کردن یک پیام جدید توسط ادمین، آن را «خوانده‌شده» می‌کند */
	async getContactMessageById(contactMessageId: string) {
		let contactMessage = await this.contactMessageRepository.findByContactMessageId(contactMessageId);
		if (!contactMessage) throw new NotFoundError("پیام یافت نشد");

		if (contactMessage.status === ContactMessageStatus.NEW) {
			contactMessage =
				(await this.contactMessageRepository.updateContactMessage(contactMessageId, { status: ContactMessageStatus.READ })) ??
				contactMessage;
		}

		return {
			field: "getContactMessageById",
			success: true,
			message: "پیام با موفقیت دریافت شد",
			data: new ContactMessageTransform().contactMessage(contactMessage),
		};
	}

	async updateContactMessageStatus(contactMessageId: string, data: UpdateContactMessageStatusDto) {
		const contactMessage = await this.contactMessageRepository.findByContactMessageId(contactMessageId);
		if (!contactMessage) throw new NotFoundError("پیام یافت نشد");

		const updated = await this.contactMessageRepository.updateContactMessage(contactMessageId, {
			status: data.status,
			...(data.adminNote !== undefined ? { adminNote: data.adminNote.trim() } : {}),
		});
		if (!updated) throw new BadRequestError("ویرایش پیام با خطا مواجه شد");

		return {
			field: "updateContactMessageStatus",
			success: true,
			message: "وضعیت پیام با موفقیت به‌روزرسانی شد",
			data: new ContactMessageTransform().contactMessage(updated),
		};
	}
}
