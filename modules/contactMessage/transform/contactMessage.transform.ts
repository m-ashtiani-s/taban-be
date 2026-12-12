import { PaginationResult } from "../../../shared/utils/pagination.util";
import { ContactMessageDto } from "../dto/contactMessage.dto";
import { ContactMessageDocument } from "../model/contactMessage.model";

export default class ContactMessageTransform {
	contactMessage(doc: ContactMessageDocument): ContactMessageDto {
		return {
			contactMessageId: String(doc._id),
			fullName: doc.fullName,
			mobile: doc.mobile,
			subject: doc.subject,
			message: doc.message,
			status: doc.status,
			adminNote: doc.adminNote ?? "",
			createdAt: doc.createdAt,
			updatedAt: doc.updatedAt,
		};
	}

	contactMessages(docs: ContactMessageDocument[]): ContactMessageDto[] {
		return docs.map((doc) => this.contactMessage(doc));
	}

	paginatedContactMessages(paginated: PaginationResult<ContactMessageDocument>): PaginationResult<ContactMessageDto> {
		return {
			...paginated,
			elements: this.contactMessages(paginated.elements),
		};
	}
}
