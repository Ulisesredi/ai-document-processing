import type { ExtractionProfile } from '../model.types.js';
import {
  invoiceJsonSchema,
  parseInvoiceExtraction,
} from './invoice/invoice.schema.js';
import { INVOICE_SYSTEM_PROMPT } from './invoice/invoice.prompt.js';

const profiles = {
  invoice: {
    prompt: INVOICE_SYSTEM_PROMPT,
    schema: invoiceJsonSchema,
    parse: parseInvoiceExtraction,
  },
} as const satisfies Record<string, ExtractionProfile<unknown>>;

export type ProfileType = keyof typeof profiles;
export type ProfileResult = ReturnType<(typeof profiles)[ProfileType]['parse']>;

export function isProfileType(value: unknown): value is ProfileType {
  return typeof value === 'string' && Object.hasOwn(profiles, value);
}

export function getProfileParams(profile: ProfileType) {
  return profiles[profile];
}
