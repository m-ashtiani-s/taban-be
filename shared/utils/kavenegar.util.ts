import axios from "axios";

/**
 * ارسال کد تایید با سرویس lookup کاوه‌نگار.
 * template نام قالبی است که در پنل کاوه‌نگار ثبت شده؛ اگر داده نشود قالب ورود (KAVENEGAR_TEMPLATE) استفاده می‌شود.
 */
export async function sendOtpSms(receptor: string, token: number, template: string | undefined = process.env.KAVENEGAR_TEMPLATE): Promise<void> {
	const apiKey = process.env.KAVENEGAR_API_KEY;

	try {
		const response = await axios.get(`https://api.kavenegar.com/v1/${apiKey}/verify/lookup.json`, {
			params: { receptor, token, template },
		});
		console.log("[Kavenegar] OTP sent:", JSON.stringify(response.data));
	} catch (error: any) {
		console.error("[Kavenegar] Failed to send OTP:", error?.response?.data ?? error?.message);
		throw error;
	}
}
