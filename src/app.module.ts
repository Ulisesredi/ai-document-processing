import { Module } from '@nestjs/common';
import { ExtractionsModule } from './extractions/extractions.module.js';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true }),
    ExtractionsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
