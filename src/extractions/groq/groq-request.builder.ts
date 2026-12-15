import { invoiceJsonSchema } from './invoice.schema.js';
import type { GroqInvoiceRequest } from './groq.types.js';

const INVOICE_SYSTEM_PROMPT =
  'Extraé los datos de la factura a partir del texto. Usá null cuando un dato no figure o sea ambiguo. issuerName es la razón social del emisor. Conservá los ceros y el guion del número de factura. Devolvé las fechas en YYYY-MM-DD. Para dueOn, buscá la fecha asociada a «Fecha Vto.» o «Vencimiento» de la factura. La fecha puede aparecer antes o después de la etiqueta en la misma línea. Excluí las fechas de las líneas que mencionan CAE o CAEA. Si encontrás un vencimiento de la factura claramente identificado, devolvelo aunque coincida con la fecha de emisión. Para totalAmount usá el importe final como texto decimal con punto y sin separadores de miles. Si una factura argentina indica pesos, usá ARS como currency. Escribí summary en español, en una o dos oraciones, con el tipo de factura y el concepto facturado.';

export function buildGroqInvoiceRequest(
  documentText: string,
): GroqInvoiceRequest {
  return {
    model: 'openai/gpt-oss-20b',
    messages: [
      {
        role: 'system',
        content: INVOICE_SYSTEM_PROMPT,
      },
      {
        role: 'user',
        content: documentText,
      },
    ],
    response_format: {
      type: 'json_schema',
      json_schema: {
        name: 'invoice_extraction',
        strict: true,
        schema: invoiceJsonSchema,
      },
    },
  };
}
