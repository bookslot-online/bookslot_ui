export type PasswordRequirementId = "minLength" | "uppercase" | "digit" | "special";

export type PasswordRequirementStatus = Record<PasswordRequirementId, boolean>;

export function assessPasswordRequirements(password: string): PasswordRequirementStatus {
  return {
    minLength: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    digit: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
}

export function passwordMeetsPolicy(password: string): boolean {
  const status = assessPasswordRequirements(password);
  return status.minLength && status.uppercase && status.digit && status.special;
}

const REQUIREMENT_ORDER: PasswordRequirementId[] = ["minLength", "uppercase", "digit", "special"];

export function unmetPasswordRequirementIds(password: string): PasswordRequirementId[] {
  const status = assessPasswordRequirements(password);
  return REQUIREMENT_ORDER.filter((id) => !status[id]);
}