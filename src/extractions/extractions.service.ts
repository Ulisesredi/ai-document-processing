import { Injectable } from '@nestjs/common';
import start_mock_response from '../mocks/start-response.js';

@Injectable()
export class ExtractionsService {
  extract(file: Express.Multer.File) {
    return start_mock_response;
  }
}
