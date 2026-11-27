
export function scrubPii(text: string): string {
  if (!text) return "";

  let scrubbed = text;

  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
  scrubbed = scrubbed.replace(emailRegex, "[EMAIL_REDACTED]");

  const ccRegex = /\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4,7}\b/g;
  scrubbed = scrubbed.replace(ccRegex, "[CARD_REDACTED]");

  const maskedRegex = /\b(?:[xX\*]{4,}[- ]?){2,3}\d{4}\b/g;
  scrubbed = scrubbed.replace(maskedRegex, "[CARD_REDACTED]");

  const accountEndingRegex = /\b(?:A\/c|Acct|Account|Card)\s*(?:ending\s*in|ending\s*with|no\.?|number)?\s*\d{4,}\b/gi;
  scrubbed = scrubbed.replace(accountEndingRegex, "[ACCOUNT_REDACTED]");

  const indianPhoneRegex = /\b(?:\+91[\-\s]?)?[6-9]\d{9}\b/g;
  scrubbed = scrubbed.replace(indianPhoneRegex, "[PHONE_REDACTED]");

  const generalPhoneRegex = /\b(?:\+?1[\-\s]?)?\(?[2-9]\d{2}\)?[\-\s]?\d{3}[\-\s]?\d{4}\b/g;
  scrubbed = scrubbed.replace(generalPhoneRegex, "[PHONE_REDACTED]");

  const cvvRegex = /\bCVV\s*:\s*\d{3}\b/gi;
  scrubbed = scrubbed.replace(cvvRegex, "CVV: [REDACTED]");

  const otpRegex = /\b(?:OTP|verification\s*code|code)\s*(?:is|:)?\s*\b\d{4,6}\b/gi;
  scrubbed = scrubbed.replace(otpRegex, "OTP: [REDACTED]");

  const panRegex = /\b[A-Z]{5}[0-9]{4}[A-Z]\b/g;
  scrubbed = scrubbed.replace(panRegex, "[PAN_REDACTED]");

  const aadhaarRegex = /\b\d{4}\s\d{4}\s\d{4}\b/g;
  scrubbed = scrubbed.replace(aadhaarRegex, "[AADHAAR_REDACTED]");

  return scrubbed;
}
