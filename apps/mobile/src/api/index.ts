import { createMockApi } from '../mocks/api.ts';
import { createHttpApi, type Api } from './http.ts';

// Set EXPO_PUBLIC_API_URL in apps/mobile/.env.local (e.g. http://192.168.1.10:8081) to use the real Mobile API.
const url = process.env.EXPO_PUBLIC_API_URL;

export const api: Api = url ? createHttpApi(url) : createMockApi();
