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
};

export function buildRegisterPayload(fields: RegisterFormFields): RegisterRequestPayload {
  const email = fields.email.trim();
  return {
    login: loginFromEmail(email),
    email,
    password: fields.password,
    firstName: fields.firstName.trim(),
    lastName: fields.lastName.trim(),
    phone: (fields.verifiedPhone ?? fields.phone).trim(),
    emailVerificationToken: fields.emailVerificationToken,
    phoneVerificationToken: fields.phoneVerificationToken,
  };
}
