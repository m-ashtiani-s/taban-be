import { ContactMessageStatus, ContactMessageSubject } from "../model/contactMessage.model";

export interface SendContactOtpDto {
	mobile: string;
}

export interface CreateContactMessageDto {
	fullName: string;
	mobile: string;
	subject?: ContactMessageSubject;
	message: string;
	otp: number;
}

export interface UpdateContactMessageStatusDto {
	status: ContactMessageStatus;
	adminNote?: string;
}

export interface ContactMessageDto {
	contactMessageId: string;
	fullName: string;
	mobile: string;
	subject: ContactMessageSubject;
	message: string;
	status: ContactMessageStatus;
	adminNote: string;
	createdAt: Date;
	updatedAt: Date;
}
