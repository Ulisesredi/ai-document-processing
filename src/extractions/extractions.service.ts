import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import { PdfTextReader } from './pdfTextReader.js';
import { GroqClient } from './groq/groq.client.js';
import type { InvoiceExtraction } from './groq/groq.types.js';

@Injectable()
export class ExtractionsService {
  constructor(
    private readonly pdfTextReader: PdfTextReader,
    private readonly groqClient: GroqClient,
  ) {}

  async extract(file: Express.Multer.File): Promise<InvoiceExtraction> {
    let pages;

    try {
      pages = await this.pdfTextReader.readPages(file.buffer);
    } catch (error) {
      throw new Error('Failed to parse file.', { cause: error });
    }

    if (!pages.length) {
      throw new UnprocessableEntityException('Failed to process empty file.');
    }
    const documentText = pages
      .map((page) => `Página ${page.pageNumber}\n${page.text}`)
      .join('\n\n');

    return this.groqClient.callModel(documentText);
  }
}
