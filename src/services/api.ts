import { appConfig } from '../config/app-config';
import { createApiService } from './calculation.service';

export const apiService = createApiService(appConfig.apiBaseUrl);
