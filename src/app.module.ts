import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ExtractionsModule } from './extractions/extractions.module.js';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ExtractionsModule,
    ConfigModule.forRoot({ isGlobal: true, cache: true }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
