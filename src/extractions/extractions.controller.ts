import {
  BadRequestException,
  Controller,
  FileTypeValidator,
  HttpCode,
  HttpStatus,
  ParseFilePipe,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ExtractionsService } from './extractions.service.js';
import { FileInterceptor } from '@nestjs/platform-express';
import { isProfileType } from './model/profiles/index.js';

@Controller('extractions')
export class ExtractionsController {
  constructor(private readonly extractionsService: ExtractionsService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }),
  )
  async extract(
    @Query('type') type: unknown,
    @UploadedFile(
      new ParseFilePipe({
        validators: [new FileTypeValidator({ fileType: 'application/pdf' })],
      }),
    )
    file: Express.Multer.File,
  ) {
    if (type === undefined) {
      throw new BadRequestException('The "type" query parameter is required.');
    }

    if (!isProfileType(type)) {
      throw new BadRequestException(
        'The "type" query parameter must be a supported document profile.',
      );
    }

    return this.extractionsService.extract(file, type);
  }
}
