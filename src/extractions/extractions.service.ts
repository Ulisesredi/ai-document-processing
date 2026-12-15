import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import { PdfTextReader } from './pdfTextReader.js';
import { ModelClient } from './model/model.client.js';
import {
  getProfileParams,
  type ProfileResult,
  type ProfileType,
} from './model/profiles/index.js';

@Injectable()
export class ExtractionsService {
  constructor(
    private readonly pdfTextReader: PdfTextReader,
    private readonly modelClient: ModelClient,
  ) {}

  async extract(
    file: Express.Multer.File,
    profile: ProfileType,
  ): Promise<ProfileResult> {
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

    return this.modelClient.callModel<ProfileResult>(
      documentText,
      getProfileParams(profile),
    );
  }
}
