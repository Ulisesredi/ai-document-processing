import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ExtractionsService } from './extractions.service.js';

@Controller('extractions')
export class ExtractionsController {
  constructor(private extractionsService: ExtractionsService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  extract() {
    return this.extractionsService.extract();
  }
}
