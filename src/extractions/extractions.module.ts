import { Module } from '@nestjs/common';
import { ExtractionsController } from './extractions.controller.js';
import { ExtractionsService } from './extractions.service.js';
import { PdfTextReader } from './pdfTextReader.js';
import { ModelClient } from './model/model.client.js';

@Module({
  controllers: [ExtractionsController],
  providers: [ExtractionsService, PdfTextReader, ModelClient],
})
export class ExtractionsModule {}
