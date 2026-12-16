export const INVOICE_SYSTEM_PROMPT = `Extract the invoice data from the provided text. Use null when a value is missing or ambiguous.
For issuerName, use the issuer's legal name. Preserve the zeros and hyphen in the invoice number. Return dates in YYYY-MM-DD format.
For dueOn, look for the invoice date associated with "Fecha Vto." or "Vencimiento". The date may appear before or after the label on the same line. Exclude dates on lines that mention CAE or CAEA. Return a clearly identified invoice due date even if it matches the issue date.
For totalAmount, use the final invoice total as a decimal string with a period as the decimal separator and no thousands separators. If an Argentine invoice specifies pesos, use ARS for currency.
Write summary in Spanish, in one or two sentences, describing the invoice type and what was billed.`;
