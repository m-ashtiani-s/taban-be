import { BadRequestError } from "../../../shared/base/badRequestError.error";
import { generateOtp } from "../../../shared/utils/generateOtp.util";
import { sendOtpSms } from "../../../shared/utils/kavenegar.util";
import OtpRepository from "../../auth/repository/otp.repository";
import { CreateContactMessageDto } from "../dto/contactMessage.dto";
import { ContactMessageStatus, ContactMessageSubject } from "../model/contactMessage.model";
import ContactMessageRepository from "../repository/contactMessage.repository";
import ContactMessageTransform from "../transform/contactMessage.transform";

export default class ContactMessageService {
	private contactMessageRepository = new ContactMessageRepository();
	private otpRepository = new OtpRepository();

	private static readonly OTP_TTL_MS = 2 * 60 * 1000;
	private static readonly MAX_OTP_ATTEMPTS = 5;
	/** سقف پیام از یک شماره در ۲۴ ساعت؛ جلوی اسپم و هزینه‌ی پیامک را می‌گیرد */
	private static readonly DAILY_MESSAGE_LIMIT = 5;

	/** کلید جدا از کد ورود، تا درخواست کد فرم تماس کد ورودِ همان شماره را باطل نکند */
	private otpKey(mobile: string): string {
		return `contact:${mobile}`;
	}

	private async assertUnderDailyLimit(mobile: string): Promise<void> {
		const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
		const count = await this.contactMessageRepository.countByMobileSince(mobile, since);
		if (count >= ContactMessageService.DAILY_MESSAGE_LIMIT) {
			throw new BadRequestError("از این شماره امروز پیام‌های زیادی ثبت شده است؛ لطفاً فردا دوباره تلاش کنید یا با ما تماس بگیرید");
		}
	}

	async sendOtp(mobile: string) {
		await this.assertUnderDailyLimit(mobile);

		const key = this.otpKey(mobile);
		const existingOtp = await this.otpRepository.findByOtpId(key);
		const now = new Date();
		const code = generateOtp();
		const expireTime = new Date(now.getTime() + ContactMessageService.OTP_TTL_MS);

		if (existingOtp && existingOtp.expireTime > now) {
			throw new BadRequestError("کد تایید در ۲ دقیقه اخیر ارسال شده است. لطفاً بعداً تلاش کنید");
		}

		if (existingOtp) {
			await this.otpRepository.updateOtp(existingOtp, { code, expireTime, approved: false, attempts: 0 });
		} else {
			await this.otpRepository.createOtp({ otpId: key, code, expireTime, approved: false, attempts: 0 });
		}

		try {
			await sendOtpSms(mobile, code, process.env.KAVENEGAR_CONTACT_TEMPLATE || process.env.KAVENEGAR_TEMPLATE);
		} catch {
			throw new BadRequestError("ارسال پیامک با خطا مواجه شد، لطفاً مجدداً تلاش کنید");
		}

		return {
			field: "sendContactOtp",
			success: true,
			message: "کد تایید به شماره موبایل شما ارسال شد",
			data: null,
		};
	}

	async createContactMessage(data: CreateContactMessageDto) {
		await this.assertUnderDailyLimit(data.mobile);

		const existingOtp = await this.otpRepository.findByOtpId(this.otpKey(data.mobile));
		if (!existingOtp) {
			throw new BadRequestError("ابتدا کد تایید را دریافت کنید");
		}

		const now = new Date();
		if (existingOtp.expireTime < now) {
			throw new BadRequestError("کد تایید منقضی شده است، لطفاً کد جدید دریافت کنید");
		}
		if (data.otp !== existingOtp.code) {
			const attempts = Number(existingOtp.attempts ?? 0) + 1;
			if (attempts >= ContactMessageService.MAX_OTP_ATTEMPTS) {
				// باطل کردن کد با بردن انقضا به گذشته؛ از این به بعد فقط کد جدید پذیرفته می‌شود
				await this.otpRepository.updateOtp(existingOtp, { attempts, expireTime: new Date(now.getTime() - 1000) });
				throw new BadRequestError("تعداد تلاش‌های مجاز به پایان رسید، لطفاً کد جدید دریافت کنید");
			}
			await this.otpRepository.updateOtp(existingOtp, { attempts });
			throw new BadRequestError("کد تایید صحیح نیست");
		}

		const contactMessage = await this.contactMessageRepository.createContactMessage({
			fullName: data.fullName.trim(),
			mobile: data.mobile,
			subject: data.subject ?? ContactMessageSubject.OTHER,
			message: data.message.trim(),
			status: ContactMessageStatus.NEW,
		});
		// کد بعد از ثبت موفق مصرف می‌شود؛ اگر ثبت شکست بخورد کاربر می‌تواند با همان کد دوباره بفرستد
		await this.otpRepository.deleteOtp(existingOtp);

		return {
			field: "createContactMessage",
			success: true,
			message: "پیام شما با موفقیت ثبت شد. به‌زودی با شما تماس می‌گیریم",
			data: new ContactMessageTransform().contactMessage(contactMessage),
		};
	}
}
