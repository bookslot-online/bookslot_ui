export function isBookingContactReady(
  givenName: string,
  phoneValid: boolean,
  consentAccepted: boolean,
): boolean {
  return givenName.trim().length > 0 && phoneValid && consentAccepted;
}
