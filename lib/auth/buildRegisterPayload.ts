import { attachCaptchaToken } from "./loginCaptcha";
import { loginFromEmail } from "./loginFromEmail";

export type RegisterFormFields = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  verifiedPhone?: string;
  emailVerificationToken: string;
  phoneVerificationToken: string;
  termsAcceptedAt?: string;
  captchaToken?: string;
};

export type RegisterRequestPayload = {
  login: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  emailVerificationToken: string;
  phoneVerificationToken: string;
  termsAcceptedAt?: string;
  captchaToken?: string;
};

export function registerPhoneFieldsFromVerification(result: {
  phone: string;
  phoneVerificationToken: string;
}): Pick<RegisterFormFields, "phone" | "verifiedPhone" | "phoneVerificationToken"> {
  if (!result.phoneVerificationToken.trim()) {
    return { phone: "", verifiedPhone: "", phoneVerificationToken: "" };
  }
  const phone = result.phone.trim();
  return {
    phone,
    verifiedPhone: phone,
    phoneVerificationToken: result.phoneVerificationToken,
  };
}

export function buildRegisterPayload(fields: RegisterFormFields): RegisterRequestPayload {
  const email = fields.email.trim();
  const phoneVerificationToken = fields.phoneVerificationToken;
  const phone = phoneVerificationToken.trim()
    ? (fields.verifiedPhone ?? fields.phone).trim()
    : "";
  const payload: RegisterRequestPayload = {
    login: loginFromEmail(email),
    email,
    password: fields.password,
    firstName: fields.firstName.trim(),
    lastName: fields.lastName.trim(),
    phone,
    emailVerificationToken: fields.emailVerificationToken,
    phoneVerificationToken,
  };
  if (fields.termsAcceptedAt) {
    payload.termsAcceptedAt = fields.termsAcceptedAt;
  }
  return attachCaptchaToken(payload, fields.captchaToken);
}
