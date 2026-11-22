import { spawn, type ChildProcess } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { existsSync, openSync } from 'node:fs';
import path from 'node:path';
import { config, MEDIA_TEST_DIR } from './config';

let child: ChildProcess | null = null;
let starting: Promise<StartResult> | null = null;
let logFd: number | null = null;

export type StartResult = { started: boolean; up: boolean; detail: string };

async function request(pathname: string, init: RequestInit = {}, timeoutMs = 8000): Promise<Response> {
  return fetch(`${config.comfyui.url}${pathname}`, { ...init, signal: AbortSignal.timeout(timeoutMs) });
}

export async function isComfyUp(): Promise<boolean> {
  try {
    const response = await request('/system_stats', {}, 2500);
    return response.ok;
  } catch {
    return false;
  }
}

export async function waitForComfyUI(timeoutMs = 150_000): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await isComfyUp()) return true;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  return false;
}

/**
 * Starts the local ComfyUI install with the Python interpreter that actually
 * has torch/CUDA. Uses the extracted FLUX schnell workflow only.
 */
export async function startComfyUI(): Promise<StartResult> {
  if (await isComfyUp()) return { started: false, up: true, detail: 'ComfyUI đã chạy sẵn' };
  if (starting) return starting;

  starting = (async (): Promise<StartResult> => {
    if (!existsSync(config.comfyui.python)) {
      return { started: false, up: false, detail: `Không thấy Python: ${config.comfyui.python}` };
    }
    if (!existsSync(path.join(config.comfyui.dir, 'main.py'))) {
      return { started: false, up: false, detail: `Không thấy main.py trong ${config.comfyui.dir}` };
    }

    try {
      logFd = openSync(config.comfyui.logFile, 'a');
      child = spawn(
        config.comfyui.python,
        ['main.py', '--listen', '127.0.0.1', '--port', '8188', '--disable-auto-launch'],
        {
          cwd: config.comfyui.dir,
          detached: true,
          windowsHide: true,
          stdio: ['ignore', logFd, logFd],
        },
      );
      child.unref();
    } catch (error) {
      return {
        started: false,
        up: false,
        detail: error instanceof Error ? `Không khởi động được ComfyUI: ${error.message}` : 'Không khởi động được ComfyUI',
      };
    }

    const up = await waitForComfyUI();
    return {
      started: true,
      up,
      detail: up ? 'Đã khởi động ComfyUI' : 'Đã chạy lệnh nhưng ComfyUI chưa phản hồi (xem data/logs/comfyui.log)',
    };
  })().finally(() => {
    starting = null;
  });

  return starting;
}

export type FluxImageRequest = {
  prompt: string;
  width?: number;
  height?: number;
  seed?: number;
  steps?: number;
  prefix?: string;
  outputDir?: string;
};

export type FluxImage = {
  path: string;
  filename: string;
  seed: number;
  width: number;
  height: number;
  prompt: string;
};

function clampDimension(value: number, fallback: number): number {
  if (!Number.isFinite(value) || value <= 0) return fallback;
  const clamped = Math.max(256, Math.min(1536, Math.round(value)));
  return clamped % 16 === 0 ? clamped : Math.round(clamped / 16) * 16;
}

function buildWorkflow({
  prompt,
  width,
  height,
  seed,
  steps,
  prefix,
}: Required<Pick<FluxImageRequest, 'prompt' | 'width' | 'height' | 'seed' | 'steps' | 'prefix'>>) {
  // FLUX.1 schnell: 4 steps, CFG 1.0, euler/simple. With CFG 1.0 the negative
  // input is ignored, so the positive prompt is wired to both slots.
  return {
    '1': { class_type: 'UnetLoaderGGUF', inputs: { unet_name: config.comfyui.unet } },
    '2': {
      class_type: 'DualCLIPLoader',
      inputs: {
        clip_name1: 't5xxl_fp8_e4m3fn.safetensors',
        clip_name2: 'clip_l.safetensors',
        type: 'flux',
      },
    },
    '3': { class_type: 'VAELoader', inputs: { vae_name: 'ae.safetensors' } },
    '4': { class_type: 'CLIPTextEncode', inputs: { text: prompt, clip: ['2', 0] } },
    '5': { class_type: 'EmptySD3LatentImage', inputs: { width, height, batch_size: 1 } },
    '6': {
      class_type: 'KSampler',
      inputs: {
        model: ['1', 0],
        positive: ['4', 0],
        negative: ['4', 0],
        latent_image: ['5', 0],
        seed,
        steps,
        cfg: 1.0,
        sampler_name: 'euler',
        scheduler: 'simple',
        denoise: 1.0,
      },
    },
    '7': { class_type: 'VAEDecode', inputs: { samples: ['6', 0], vae: ['3', 0] } },
    '8': { class_type: 'SaveImage', inputs: { images: ['7', 0], filename_prefix: prefix } },
  };
}

type HistoryImage = { filename?: string; subfolder?: string; type?: string };

export async function generateFluxImage(input: FluxImageRequest): Promise<FluxImage> {
  const prompt = `${input.prompt.trim()} No text, no letters, no words, no typography, no logo, no watermark, no signature, no handwriting, no artist mark, no UI screenshot.`.trim();
  const width = clampDimension(input.width ?? 1024, 1024);
  const height = clampDimension(input.height ?? 1280, 1280);
  const seed = Math.max(1, Math.floor(input.seed ?? Math.floor(Math.random() * 2_000_000_000)));
  const steps = Math.max(1, Math.min(8, Math.floor(input.steps ?? 4)));
  const prefix = (input.prefix ?? 'dca').replace(/[^a-z0-9_-]/gi, '');
  const outputDir = input.outputDir ?? MEDIA_TEST_DIR;

  const workflow = buildWorkflow({ prompt, width, height, seed, steps, prefix });
  let response: Response;
  try {
    response = await request('/prompt', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ prompt: workflow, client_id: randomUUID() }),
    });
  } catch {
    throw new Error('Không kết nối được ComfyUI. Bật ComfyUI trước.');
  }

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`ComfyUI từ chối workflow (HTTP ${response.status})${text ? `: ${text.slice(0, 300)}` : ''}`);
  }

  const body = (await response.json()) as { prompt_id?: string; error?: unknown };
  if (!body.prompt_id) throw new Error('ComfyUI không trả về prompt_id');

  const deadline = Date.now() + 6 * 60 * 1000;
  let image: HistoryImage | null = null;
  while (Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    let historyResponse: Response;
    try {
      historyResponse = await request(`/history/${encodeURIComponent(body.prompt_id)}`, {}, 8000);
    } catch {
      continue;
    }
    if (!historyResponse.ok) continue;
    const history = (await historyResponse.json()) as Record<string, unknown>;
    const entry = history[body.prompt_id] as
      | { outputs?: Record<string, { images?: HistoryImage[] }>; status?: { status_str?: string; messages?: unknown } }
      | undefined;
    if (!entry) continue;

    if (entry.status?.status_str === 'error') {
      throw new Error('ComfyUI báo lỗi khi render workflow');
    }

    for (const output of Object.values(entry.outputs ?? {})) {
      const found = output.images?.find((item) => item.filename);
      if (found) {
        image = found;
        break;
      }
    }
    if (image) break;
  }

  if (!image?.filename) throw new Error('Hết thời gian chờ ảnh từ ComfyUI');

  const safeName = path.basename(image.filename).replace(/[^a-zA-Z0-9._-]/g, '_');
  const view = new URL(`${config.comfyui.url}/view`);
  view.searchParams.set('filename', safeName);
  if (image.subfolder) view.searchParams.set('subfolder', image.subfolder);
  view.searchParams.set('type', image.type ?? 'output');

  const imageResponse = await request(`${view.pathname}${view.search}`, {}, 30_000);
  if (!imageResponse.ok) throw new Error(`Không tải được ảnh từ ComfyUI (HTTP ${imageResponse.status})`);

  const filename = `dca-${Date.now()}-${seed}.png`;
  const filePath = path.join(outputDir, filename);
  const buffer = Buffer.from(await imageResponse.arrayBuffer());
  const { writeFile } = await import('node:fs/promises');
  await writeFile(filePath, buffer);

  return { path: filePath, filename, seed, width, height, prompt };
}
