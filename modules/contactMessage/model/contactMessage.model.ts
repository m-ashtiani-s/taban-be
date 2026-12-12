import mongoose, { Document, PaginateModel, Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

export enum ContactMessageSubject {
	ORDER = "order",
	TRACKING = "tracking",
	ENTERPRISE = "enterprise",
	FEEDBACK = "feedback",
	OTHER = "other",
}

export enum ContactMessageStatus {
	NEW = "new",
	READ = "read",
	ANSWERED = "answered",
}

export interface ContactMessage {
	fullName: string;
	/** شماره‌ی موبایلی که با کد تایید پیامکی تایید شده */
	mobile: string;
	subject: ContactMessageSubject;
	message: string;
	status: ContactMessageStatus;
	/** یادداشت داخلی ادمین؛ به کاربر نمایش داده نمی‌شود */
	adminNote: string;
}

export interface ContactMessageDocument extends ContactMessage, Document {
	createdAt: Date;
	updatedAt: Date;
}

const contactMessageSchema = new Schema(
	{
		fullName: { type: String, required: true, trim: true },
		mobile: { type: String, required: true, trim: true },
		subject: { type: String, enum: Object.values(ContactMessageSubject), default: ContactMessageSubject.OTHER, required: true },
		message: { type: String, required: true, trim: true },
		status: { type: String, enum: Object.values(ContactMessageStatus), default: ContactMessageStatus.NEW, required: true },
		adminNote: { type: String, default: "" },
	},
	{ timestamps: true }
);

contactMessageSchema.index({ status: 1, createdAt: -1 });
contactMessageSchema.index({ mobile: 1, createdAt: -1 });
contactMessageSchema.plugin(mongoosePaginate);

const ContactMessageModel = mongoose.model<ContactMessageDocument, PaginateModel<ContactMessageDocument>>(
	"ContactMessage",
	contactMessageSchema
);

export default ContactMessageModel;
