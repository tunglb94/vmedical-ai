import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync, mkdirSync } from 'node:fs';
import dotenv from 'dotenv';

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(here, '..');

dotenv.config({ path: path.join(ROOT, '.env.local'), quiet: true });
dotenv.config({ path: path.join(ROOT, '.env'), quiet: true });

export const DATA_DIR = path.join(ROOT, 'data');
export const LOG_DIR = path.join(DATA_DIR, 'logs');
/** Mặc định của generateFluxImage() khi không truyền outputDir. */
export const MEDIA_TEST_DIR = path.join(DATA_DIR, 'generated');

for (const dir of [DATA_DIR, LOG_DIR, MEDIA_TEST_DIR]) mkdirSync(dir, { recursive: true });

const str = (name: string, fallback = ''): string => (process.env[name] ?? fallback).trim();

export const config = {
  root: ROOT,
  comfyui: {
    url: str('COMFYUI_URL', 'http://127.0.0.1:8188').replace(/\/$/, ''),
    python: str('COMFYUI_PYTHON', 'C:\Users\PC\AppData\Local\Programs\Python\Python313\python.exe'),
    dir: str('COMFYUI_DIR', 'I:\ComfyUI'),
    unet: str('COMFYUI_UNET', 'flux1-schnell-Q4_K_S.gguf'),
    logFile: path.join(LOG_DIR, 'comfyui.log'),
  },
};

export function hasComfyUI(): boolean {
  return existsSync(config.comfyui.python) && existsSync(path.join(config.comfyui.dir, 'main.py'));
}
