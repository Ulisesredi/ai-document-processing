import { z } from 'zod';
import type { JsonObjectSchema } from '../../model.types.js';

export const invoiceSchema = z.strictObject({
  issuerName: z.nullable(z.string()),
  invoiceNumber: z.nullable(z.string()),
  issuedOn: z.nullable(z.string()),
  dueOn: z.nullable(z.string()),
  currency: z.nullable(z.string()),
  totalAmount: z.nullable(z.string()),
  summary: z.nullable(z.string()),
});

export type InvoiceExtraction = z.infer<typeof invoiceSchema>;

const { type, properties, required, additionalProperties } =
  z.toJSONSchema(invoiceSchema);

if (
  type !== 'object' ||
  !properties ||
  !required ||
  additionalProperties !== false
) {
  throw new Error('Invoice schema must generate a strict JSON object schema.');
}

export const invoiceJsonSchema: JsonObjectSchema = {
  type,
  properties,
  required,
  additionalProperties,
};

export function parseInvoiceExtraction(value: unknown): InvoiceExtraction {
  const result = invoiceSchema.safeParse(value);

  if (!result.success) {
    throw new Error('Model returned an invalid invoice extraction.');
  }

  return result.data;
}
