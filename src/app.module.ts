import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ExtractionsController } from './extractions/extractions.controller.js';
import { ExtractionsService } from './extractions/extractions.service.js';
import { ExtractionsModule } from './extractions/extractions.module.js';

@Module({
  imports: [ExtractionsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
