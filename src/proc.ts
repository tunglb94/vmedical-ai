import { spawn } from 'node:child_process';

export type RunResult = { code: number; stdout: string; stderr: string };

/** Runs a program without a shell. Output is capped so a chatty ffmpeg cannot fill memory. */
export function run(
  cmd: string,
  args: string[],
  options: { timeoutMs?: number; cwd?: string; input?: Buffer; onStdout?: (chunk: string) => void } = {},
): Promise<RunResult> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { cwd: options.cwd, windowsHide: true });
    const cap = 400_000;
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk: Buffer) => {
      const text = chunk.toString('utf8');
      if (stdout.length < cap) stdout += text;
      options.onStdout?.(text);
    });
    child.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString('utf8');
      if (stderr.length > cap) stderr = stderr.slice(-cap);
    });
    const timer = options.timeoutMs
      ? setTimeout(() => {
          child.kill('SIGKILL');
          reject(new Error(`${cmd} chạy quá ${Math.round(options.timeoutMs! / 1000)} giây.`));
        }, options.timeoutMs)
      : null;
    child.on('error', (error) => {
      if (timer) clearTimeout(timer);
      reject(error);
    });
    child.on('close', (code) => {
      if (timer) clearTimeout(timer);
      resolve({ code: code ?? -1, stdout, stderr });
    });
    if (options.input) child.stdin.end(options.input);
    else child.stdin.end();
  });
}

export async function ffmpeg(args: string[], timeoutMs = 600_000): Promise<string> {
  const result = await run('ffmpeg', ['-hide_banner', '-nostdin', '-y', ...args], { timeoutMs });
  if (result.code !== 0) {
    // ffmpeg dumps stream metadata first and progress with \r, so the last
    // lines rarely hold the reason. Prefer lines that name a failure.
    const lines = result.stderr.trim().split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    const bad = lines.filter((line) => /error|invalid|cannot|unable|failed|no such|permission|no space|corrupt|partial|conversion/i.test(line));
    const tail = (bad.length ? bad : lines).slice(-3).join(' | ');
    throw new Error(`ffmpeg lỗi (mã ${result.code}): ${tail.slice(0, 400)}`);
  }
  return result.stderr;
}

export type Probe = { durationSec: number; width: number | null; height: number | null; hasAudio: boolean };

export async function probe(file: string): Promise<Probe> {
  const result = await run(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,width,height', '-of', 'json', file],
    { timeoutMs: 60_000 },
  );
  if (result.code !== 0) throw new Error(`Không đọc được file video: ${result.stderr.slice(0, 200)}`);
  const data = JSON.parse(result.stdout) as {
    format?: { duration?: string };
    streams?: Array<{ codec_type?: string; width?: number; height?: number }>;
  };
  const video = data.streams?.find((s) => s.codec_type === 'video');
  const durationSec = Number(data.format?.duration);
  if (!video || !Number.isFinite(durationSec) || durationSec <= 0) {
    throw new Error('File này không phải video đọc được.');
  }
  return {
    durationSec,
    width: video.width ?? null,
    height: video.height ?? null,
    hasAudio: !!data.streams?.some((s) => s.codec_type === 'audio'),
  };
}

export async function audioDuration(file: string): Promise<number> {
  const result = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], {
    timeoutMs: 30_000,
  });
  const value = Number(result.stdout.trim());
  if (!Number.isFinite(value) || value <= 0) throw new Error(`Không đo được độ dài âm thanh: ${file}`);
  return value;
}
