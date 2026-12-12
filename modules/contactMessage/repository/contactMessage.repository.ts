import { FilterQuery, PaginateResult } from "mongoose";
import ContactMessageModel, { ContactMessageDocument, ContactMessageStatus } from "../model/contactMessage.model";
import { ContactMessageFilters } from "../dto/contactMessageFilters.dto";
import { PaginationInput, PaginationResult } from "../../../shared/utils/pagination.util";

function escapeRegex(value: string): string {
	return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export default class ContactMessageRepository {
	async createContactMessage(data: Partial<ContactMessageDocument>): Promise<ContactMessageDocument> {
		const contactMessage = new ContactMessageModel(data);
		return contactMessage.save();
	}

	async findByContactMessageId(contactMessageId: string): Promise<ContactMessageDocument | null> {
		return ContactMessageModel.findById(contactMessageId).exec();
	}

	async countByMobileSince(mobile: string, since: Date): Promise<number> {
		return ContactMessageModel.countDocuments({ mobile, createdAt: { $gte: since } }).exec();
	}

	async findPaginated(filters: ContactMessageFilters, pagination: PaginationInput): Promise<PaginationResult<ContactMessageDocument>> {
		const query: FilterQuery<ContactMessageDocument> = {};

		if (filters.term) {
			const pattern = { $regex: escapeRegex(filters.term), $options: "i" };
			query.$or = [{ fullName: pattern }, { mobile: pattern }, { message: pattern }];
		}
		if (filters.status) {
			query.status = filters.status;
		}
		if (filters.subject) {
			query.subject = filters.subject;
		}

		const res: PaginateResult<ContactMessageDocument> = await ContactMessageModel.paginate(query, {
			page: pagination.page,
			limit: pagination.limit,
			sort: pagination.sort,
		});

		return {
			page: res.page ?? 1,
			pageSize: res.limit,
			totalPages: res.totalPages,
			totalElements: res.totalDocs,
			elements: res.docs,
		};
	}

	async updateContactMessage(
		contactMessageId: string,
		data: { status?: ContactMessageStatus; adminNote?: string }
	): Promise<ContactMessageDocument | null> {
		return ContactMessageModel.findByIdAndUpdate(contactMessageId, { $set: data }, { new: true, runValidators: true }).exec();
	}
}
