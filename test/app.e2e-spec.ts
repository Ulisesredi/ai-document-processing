import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { ModelClient } from '../src/extractions/model/model.client.js';
import { getProfileParams } from '../src/extractions/model/profiles/index.js';
import { invoiceFixture } from './fixtures/invoice.js';
import { blankPdf, invoicePdf } from './fixtures/pdf.js';

describe('POST /extractions (e2e)', () => {
  const callModel = vi.fn<ModelClient['callModel']>();
  let app: INestApplication<App>;

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(ModelClient)
      .useValue({ callModel })
      .compile();

    app = module.createNestApplication();
    await app.init();
  });

  beforeEach(() => {
    callModel.mockReset();
  });

  afterAll(async () => {
    await app?.close();
  });

  function upload(path: string, pdf: Buffer) {
    return request(app.getHttpServer()).post(path).attach('file', pdf, {
      filename: 'document.pdf',
      contentType: 'application/pdf',
    });
  }

  it('returns 400 when the file is missing', async () => {
    await request(app.getHttpServer())
      .post('/extractions?type=invoice')
      .field('example', 'no PDF')
      .expect(400)
      .expect(({ body }) => expect(body.message).toBe('File is required'));

    expect(callModel).not.toHaveBeenCalled();
  });

  it.each([
    ['missing', ''],
    ['unknown', '?type=unknown'],
    ['repeated', '?type=invoice&type=invoice'],
  ])('returns 400 when the profile type is %s', async (_, query) => {
    await upload(`/extractions${query}`, invoicePdf)
      .expect(400)
      .expect(({ body }) => expect(body.message).toContain('"type"'));

    expect(callModel).not.toHaveBeenCalled();
  });

  it('returns 422 when the PDF has no extractable text', async () => {
    await upload('/extractions?type=invoice', blankPdf).expect(422);

    expect(callModel).not.toHaveBeenCalled();
  });

  it('returns the extracted invoice and passes PDF text to the model', async () => {
    callModel.mockResolvedValue(invoiceFixture);

    await upload('/extractions?type=invoice', invoicePdf).expect(
      200,
      invoiceFixture,
    );

    expect(callModel).toHaveBeenCalledExactlyOnceWith(
      'Página 1\nFACTURA 0001-00000042',
      getProfileParams('invoice'),
    );
  });
});
