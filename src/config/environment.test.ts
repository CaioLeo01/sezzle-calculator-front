// @vitest-environment node

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { resolveProfileEnvironment } from '../../vite.config';

const temporaryDirectories: string[] = [];

function createEnvironment(base: string, develop = '', homol = '', prod = ''): string {
  const root = mkdtempSync(join(tmpdir(), 'sezzle-profile-'));
  temporaryDirectories.push(root);
  writeFileSync(join(root, '.env'), base);
  if (develop) writeFileSync(join(root, '.env.develop'), develop);
  if (homol) writeFileSync(join(root, '.env.homol'), homol);
  if (prod) writeFileSync(join(root, '.env.prod'), prod);
  return root;
}

afterEach(() => {
  while (temporaryDirectories.length) {
    const root = temporaryDirectories.pop();
    if (root) rmSync(root, { recursive: true, force: true });
  }
});

describe('profile environment loading', () => {
  it('uses the selected profile file when the versioned base value is blank', () => {
    const root = createEnvironment('APP_PROFILE=develop\nVITE_API_BASE_URL=\n', 'VITE_API_BASE_URL=http://localhost:7070\n');

    expect(resolveProfileEnvironment(root, {})).toEqual({ profile: 'develop', apiBaseUrl: 'http://localhost:7070' });
  });

  it('lets the process environment override the local profile', () => {
    const root = createEnvironment('APP_PROFILE=develop\nVITE_API_BASE_URL=\n', 'VITE_API_BASE_URL=http://localhost:7070\n');

    expect(resolveProfileEnvironment(root, { VITE_API_BASE_URL: 'https://api.example.test/' })).toEqual({
      profile: 'develop',
      apiBaseUrl: 'https://api.example.test',
    });
  });

  it('loads profile selected by process environment', () => {
    const root = createEnvironment('APP_PROFILE=develop\nVITE_API_BASE_URL=\n', '', 'VITE_API_BASE_URL=https://homol.example.test\n');

    expect(resolveProfileEnvironment(root, { APP_PROFILE: 'homol' })).toEqual({
      profile: 'homol',
      apiBaseUrl: 'https://homol.example.test',
    });
  });

  it('rejects unknown profiles and non-absolute API URLs', () => {
    const root = createEnvironment('APP_PROFILE=develop\nVITE_API_BASE_URL=\n', 'VITE_API_BASE_URL=localhost:7070\n');

    expect(() => resolveProfileEnvironment(root, { APP_PROFILE: 'stage' })).toThrow('APP_PROFILE inválido');
    expect(() => resolveProfileEnvironment(root, {})).toThrow('VITE_API_BASE_URL deve ser uma URL absoluta');
    expect(() => resolveProfileEnvironment(root, { VITE_API_BASE_URL: 'ftp://api.example.test' })).toThrow('http/https');
  });

  it('allows a blank API URL for static builds and fails at request time with guidance', () => {
    const root = createEnvironment('APP_PROFILE=develop\nVITE_API_BASE_URL=\n');

    expect(resolveProfileEnvironment(root, {})).toEqual({ profile: 'develop', apiBaseUrl: '' });
  });
});
