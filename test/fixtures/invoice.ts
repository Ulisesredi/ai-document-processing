import type { InvoiceExtraction } from '../../src/extractions/model/profiles/invoice/invoice.schema.js';

export const invoiceFixture: InvoiceExtraction = {
  issuerName: 'Comercio de Ejemplo S.A.',
  invoiceNumber: '0001-00000042',
  issuedOn: '2026-01-10',
  dueOn: null,
  currency: 'ARS',
  totalAmount: '15000.00',
  summary: 'Factura por la compra de un producto.',
};
