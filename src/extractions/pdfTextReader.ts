import { Injectable } from '@nestjs/common';
import { PDFParse } from 'pdf-parse';

export interface PdfPageText {
  pageNumber: number;
  text: string;
}

@Injectable()
export class PdfTextReader {
  async readPages(buffer: Buffer): Promise<PdfPageText[]> {
    const parser = new PDFParse({ data: buffer });

    try {
      const result = await parser.getText();

      return result.pages
        .map(({ num, text }) => {
          return {
            pageNumber: num,
            text,
          };
        })
        .filter((page) => !!page.text.trim());
    } finally {
      await parser.destroy();
    }
  }
}
