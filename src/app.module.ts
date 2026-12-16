import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validateEnvironment } from './env.validation.js';
import { ExtractionsModule } from './extractions/extractions.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validate: validateEnvironment,
    }),
    ExtractionsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
