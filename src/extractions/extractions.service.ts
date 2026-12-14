import { Injectable } from '@nestjs/common';
import start_mock_response from '../mocks/start-response.js';

@Injectable()
export class ExtractionsService {
  extract() {
    return start_mock_response;
  }
}
