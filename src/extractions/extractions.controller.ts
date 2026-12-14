import {
  Controller,
  FileTypeValidator,
  HttpCode,
  HttpStatus,
  ParseFilePipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ExtractionsService } from './extractions.service.js';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('extractions')
export class ExtractionsController {
  constructor(private extractionsService: ExtractionsService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }),
  )
  extract(
    @UploadedFile(
      new ParseFilePipe({
        validators: [new FileTypeValidator({ fileType: 'application/pdf' })],
      }),
    )
    file: Express.Multer.File,
  ) {
    return {
      ...this.extractionsService.extract(file),
    };
  }
}
