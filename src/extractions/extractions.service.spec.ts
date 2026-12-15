import { Readable } from 'node:stream';
import { UnprocessableEntityException } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { invoiceFixture } from '../../test/fixtures/invoice.js';
import { ExtractionsService } from './extractions.service.js';
import { ModelClient } from './model/model.client.js';
import { getProfileParams } from './model/profiles/index.js';
import { PdfTextReader } from './pdfTextReader.js';

describe('ExtractionsService', () => {
  const readPages = vi.fn<PdfTextReader['readPages']>();
  const callModel = vi.fn<ModelClient['callModel']>();
  const buffer = Buffer.from('PDF bytes');
  const file: Express.Multer.File = {
    fieldname: 'file',
    originalname: 'invoice.pdf',
    encoding: '7bit',
    mimetype: 'application/pdf',
    size: buffer.length,
    stream: Readable.from([buffer]),
    destination: '',
    filename: '',
    path: '',
    buffer,
  };
  let module: TestingModule;
  let service: ExtractionsService;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      providers: [
        ExtractionsService,
        { provide: PdfTextReader, useValue: { readPages } },
        { provide: ModelClient, useValue: { callModel } },
      ],
    }).compile();
    service = module.get(ExtractionsService);
  });

  beforeEach(() => {
    readPages.mockReset();
    callModel.mockReset();
  });

  afterAll(async () => {
    await module?.close();
  });

  it('reads the buffer and sends labeled pages and the selected profile to the model', async () => {
    readPages.mockResolvedValue([
      { pageNumber: 2, text: 'Invoice details' },
      { pageNumber: 4, text: 'Totals\n15000.00' },
    ]);
    callModel.mockResolvedValue(invoiceFixture);

    await expect(service.extract(file, 'invoice')).resolves.toEqual(
      invoiceFixture,
    );
    expect(readPages).toHaveBeenCalledExactlyOnceWith(buffer);
    expect(callModel).toHaveBeenCalledExactlyOnceWith(
      'Página 2\nInvoice details\n\nPágina 4\nTotals\n15000.00',
      getProfileParams('invoice'),
    );
  });

  it('rejects a PDF without extracted pages before calling the model', async () => {
    readPages.mockResolvedValue([]);

    await expect(service.extract(file, 'invoice')).rejects.toBeInstanceOf(
      UnprocessableEntityException,
    );
    expect(callModel).not.toHaveBeenCalled();
  });

  it('preserves the reader failure as the cause and skips the model', async () => {
    const cause = new Error('Invalid PDF');
    readPages.mockRejectedValue(cause);

    await expect(service.extract(file, 'invoice')).rejects.toMatchObject({
      message: 'Failed to parse file.',
      cause,
    });
    expect(callModel).not.toHaveBeenCalled();
  });
});
