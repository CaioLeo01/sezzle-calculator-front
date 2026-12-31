export const appConfig = {
  profile: import.meta.env.APP_PROFILE ?? 'develop',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '',
};
