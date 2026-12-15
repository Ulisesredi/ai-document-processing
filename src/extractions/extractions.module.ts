import { Module } from '@nestjs/common';
import { ExtractionsController } from './extractions.controller.js';
import { ExtractionsService } from './extractions.service.js';
import { PdfTextReader } from './pdfTextReader.js';
import { GroqClient } from './groq/groq.client.js';

@Module({
  controllers: [ExtractionsController],
  providers: [ExtractionsService, PdfTextReader, GroqClient],
})
export class ExtractionsModule {}
