export interface InvoiceExtraction {
  issuerName: string | null;
  invoiceNumber: string | null;
  issuedOn: string | null;
  dueOn: string | null;
  currency: string | null;
  totalAmount: string | null;
  summary: string | null;
}
