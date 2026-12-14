import { Injectable } from '@nestjs/common';
import start_mock_response from '../mocks/start-response.js';
import { PdfTextReader } from './pdfTextReader.js';

@Injectable()
export class ExtractionsService {
  constructor(private pdfTextReader: PdfTextReader) {}

  async extract(file: Express.Multer.File) {
    try {
      const pages = await this.pdfTextReader.readPages(file.buffer);
      console.log(pages);
    } catch (error) {
      throw new Error('Failed to parse file.');
    }

    return start_mock_response;
  }
}
