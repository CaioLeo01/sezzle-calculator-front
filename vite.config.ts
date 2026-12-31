import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { parse } from 'dotenv';
import { defineConfig } from 'vite';

export type AppProfile = 'develop' | 'homol' | 'prod';

export function resolveProfileEnvironment(
  root: string,
  processEnvironment: NodeJS.ProcessEnv = process.env,
): { profile: AppProfile; apiBaseUrl: string } {
  const basePath = resolve(root, '.env');
  const base = existsSync(basePath) ? parse(readFileSync(basePath)) : {};
  const profileValue = processEnvironment.APP_PROFILE?.trim() || base.APP_PROFILE?.trim() || 'develop';

  if (!['develop', 'homol', 'prod'].includes(profileValue)) {
    throw new Error(`APP_PROFILE inválido: ${profileValue}. Use develop, homol ou prod.`);
  }

  const profile = profileValue as AppProfile;
  const profilePath = resolve(root, `.env.${profile}`);
  const profileEnvironment = existsSync(profilePath) ? parse(readFileSync(profilePath)) : {};
  const apiBaseUrl =
    processEnvironment.VITE_API_BASE_URL?.trim() ||
    profileEnvironment.VITE_API_BASE_URL?.trim() ||
    base.VITE_API_BASE_URL?.trim() ||
    '';

  if (apiBaseUrl) {
    try {
      const parsedApiUrl = new URL(apiBaseUrl);
      if (!['http:', 'https:'].includes(parsedApiUrl.protocol) || !parsedApiUrl.hostname) throw new Error('URL inválida.');
    } catch {
      throw new Error('VITE_API_BASE_URL deve ser uma URL absoluta http/https, por exemplo http://localhost:7070.');
    }
  }

  return { profile, apiBaseUrl: apiBaseUrl.replace(/\/$/, '') };
}

export default defineConfig(({ mode }) => {
  const environment = resolveProfileEnvironment(process.cwd());

  return {
    plugins: [react()],
    define: {
      'import.meta.env.VITE_API_BASE_URL': JSON.stringify(environment.apiBaseUrl),
      'import.meta.env.APP_PROFILE': JSON.stringify(environment.profile),
    },
    server: {
      port: mode === 'test' ? 5173 : 5173,
      strictPort: true,
    },
  };
});
