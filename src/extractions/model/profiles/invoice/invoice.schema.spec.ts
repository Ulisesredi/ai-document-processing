import { invoiceFixture } from '../../../../../test/fixtures/invoice.js';
import { parseInvoiceExtraction } from './invoice.schema.js';

describe('parseInvoiceExtraction', () => {
  const invalidExtraction = 'Model returned an invalid invoice extraction.';

  it('accepts all invoice fields, including an explicit null', () => {
    expect(parseInvoiceExtraction(invoiceFixture)).toEqual(invoiceFixture);
  });

  it('rejects a missing field even when it would accept null', () => {
    const { dueOn: _dueOn, ...missingField } = invoiceFixture;

    expect(() => parseInvoiceExtraction(missingField)).toThrow(
      invalidExtraction,
    );
  });

  it('rejects unexpected fields', () => {
    expect(() =>
      parseInvoiceExtraction({ ...invoiceFixture, customerName: 'Example' }),
    ).toThrow(invalidExtraction);
  });

  it.each([[15000], [false], [{}], [[]]])(
    'rejects a field with value %j',
    (value) => {
      expect(() =>
        parseInvoiceExtraction({ ...invoiceFixture, totalAmount: value }),
      ).toThrow(invalidExtraction);
    },
  );

  it.each([[null], [[]], ['invoice']])(
    'rejects a non-object input %j',
    (value) => {
      expect(() => parseInvoiceExtraction(value)).toThrow(invalidExtraction);
    },
  );
});
