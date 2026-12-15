import type { JsonObjectSchema } from '../../model.types.js';
import { InvoiceExtraction } from './invoice.types.js';

const nullableString = {
  anyOf: [{ type: 'string' }, { type: 'null' }],
} as const;

export const invoiceJsonSchema = {
  type: 'object',
  properties: {
    issuerName: nullableString,
    invoiceNumber: nullableString,
    issuedOn: nullableString,
    dueOn: nullableString,
    currency: nullableString,
    totalAmount: nullableString,
    summary: nullableString,
  },
  required: [
    'issuerName',
    'invoiceNumber',
    'issuedOn',
    'dueOn',
    'currency',
    'totalAmount',
    'summary',
  ],
  additionalProperties: false,
} as const satisfies JsonObjectSchema;

const invoiceFields = invoiceJsonSchema.required;

export function parseInvoiceExtraction(value: unknown): InvoiceExtraction {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('Model returned an invalid invoice extraction.');
  }

  const record = value as Record<string, unknown>;
  const keys = Object.keys(record);
  const hasUnexpectedFields = keys.some(
    (key) => !invoiceFields.includes(key as (typeof invoiceFields)[number]),
  );
  const hasInvalidFields = invoiceFields.some(
    (field) =>
      !(field in record) ||
      (record[field] !== null && typeof record[field] !== 'string'),
  );

  if (
    hasUnexpectedFields ||
    hasInvalidFields ||
    keys.length !== invoiceFields.length
  ) {
    throw new Error('Model returned an invalid invoice extraction.');
  }

  return record as unknown as InvoiceExtraction;
}
