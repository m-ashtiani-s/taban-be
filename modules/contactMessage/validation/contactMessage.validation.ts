import { body, param, query } from "express-validator";
import { ContactMessageStatus, ContactMessageSubject } from "../model/contactMessage.model";

const mobileField = body("mobile")
	.notEmpty()
	.withMessage("شماره موبایل الزامی است")
	.bail()
	.isString()
	.trim()
	.matches(/^09\d{9}$/)
	.withMessage("شماره موبایل معتبر نیست");

const ContactMessageValidation = {
	sendOtp: [mobileField],

	createContactMessage: [
		mobileField,
		body("fullName")
			.notEmpty()
			.withMessage("نام و نام خانوادگی الزامی است")
			.bail()
			.isString()
			.trim()
			.isLength({ min: 2, max: 100 })
			.withMessage("نام باید بین ۲ تا ۱۰۰ کاراکتر باشد"),
		body("subject").optional({ nullable: true }).isIn(Object.values(ContactMessageSubject)).withMessage("موضوع پیام معتبر نیست"),
		body("message")
			.notEmpty()
			.withMessage("متن پیام الزامی است")
			.bail()
			.isString()
			.trim()
			.isLength({ min: 5, max: 2000 })
			.withMessage("متن پیام باید بین ۵ تا ۲۰۰۰ کاراکتر باشد"),
		body("otp")
			.notEmpty()
			.withMessage("کد تایید الزامی است")
			.bail()
			.matches(/^\d{4,6}$/)
			.withMessage("کد تایید معتبر نیست")
			.toInt(),
	],

	contactMessageId: [
		param("contactMessageId")
			.notEmpty()
			.withMessage("شناسه پیام الزامی است")
			.isMongoId()
			.withMessage("شناسه پیام معتبر نیست"),
	],

	getContactMessages: [
		query("term").optional().isString().withMessage("فرمت جستجو صحیح نیست").trim(),
		query("status").optional().isIn(Object.values(ContactMessageStatus)).withMessage("وضعیت پیام معتبر نیست"),
		query("subject").optional().isIn(Object.values(ContactMessageSubject)).withMessage("موضوع پیام معتبر نیست"),
		query("page").optional().isInt({ min: 1 }).withMessage("شماره صفحه باید عددی صحیح باشد"),
		query("pageSize").optional().isInt({ min: 1, max: 100 }).withMessage("اندازه صفحه معتبر نیست"),
	],

	updateContactMessageStatus: [
		body("status")
			.notEmpty()
			.withMessage("وضعیت پیام الزامی است")
			.bail()
			.isIn(Object.values(ContactMessageStatus))
			.withMessage("وضعیت پیام معتبر نیست"),
		body("adminNote")
			.optional({ nullable: true })
			.isString()
			.withMessage("یادداشت باید متن باشد")
			.isLength({ max: 1000 })
			.withMessage("یادداشت نباید بیشتر از ۱۰۰۰ کاراکتر باشد"),
	],
};

export default ContactMessageValidation;
