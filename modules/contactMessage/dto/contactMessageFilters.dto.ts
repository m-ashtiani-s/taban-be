import { ContactMessageStatus, ContactMessageSubject } from "../model/contactMessage.model";

export interface ContactMessageFilters {
	/** جست‌وجو در نام، موبایل و متن پیام */
	term?: string;
	status?: ContactMessageStatus;
	subject?: ContactMessageSubject;
}
