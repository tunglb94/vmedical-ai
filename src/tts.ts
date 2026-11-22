import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { audioDuration, ffmpeg } from './proc';

export type EnVoice = 'en-nu' | 'en-nam' | 'en-story';

/** Giọng TikTok qua relay công khai. Relay sập thì đổi TTS_URL sang bản thay thế cùng API {text,voice}->{data}. */
const TTS_URL = (process.env.TTS_URL ?? 'https://tiktok-tts.weilnet.workers.dev/api/generation').trim();

export const VOICES: Record<EnVoice, { code: string; label: string }> = {
  'en-nu': { code: 'en_us_001', label: 'Female — TikTok US' },
  'en-nam': { code: 'en_us_006', label: 'Male — TikTok narrator' },
  'en-story': { code: 'en_male_narration', label: 'Male — documentary storyteller' },
};

const MAX_CHARS = 280;

/** Cắt câu dài theo dấu câu để mỗi lần gọi relay không vượt giới hạn ký tự. */
export function splitForTts(text: string): string[] {
  if (text.length <= MAX_CHARS) return [text];
  const parts: string[] = [];
  let rest = text;
  while (rest.length > MAX_CHARS) {
    const window = rest.slice(0, MAX_CHARS);
    const cut = Math.max(window.lastIndexOf('. '), window.lastIndexOf('? '), window.lastIndexOf('! '), window.lastIndexOf(', '));
    const at = cut > 60 ? cut + 1 : window.lastIndexOf(' ');
    parts.push(rest.slice(0, at).trim());
    rest = rest.slice(at).trim();
  }
  if (rest) parts.push(rest);
  return parts;
}

async function requestOnce(text: string, voice: string): Promise<Buffer> {
  let lastError = 'không rõ';
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      const response = await fetch(TTS_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text, voice }),
        signal: AbortSignal.timeout(45_000),
      });
      const body = (await response.json().catch(() => null)) as { success?: boolean; data?: string; error?: string } | null;
      if (response.ok && body?.success && body.data) return Buffer.from(body.data, 'base64');
      lastError = body?.error ?? `HTTP ${response.status}`;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
    await new Promise((resolve) => setTimeout(resolve, 1200 * (attempt + 1)));
  }
  throw new Error(`Không tạo được giọng đọc (${lastError}).`);
}

export type SpokenClip = { file: string; durationSec: number };

/** Ghi `<dir>/<name>.mp3` và trả về độ dài giây. */
export async function speak(text: string, voice: EnVoice, dir: string, name: string): Promise<SpokenClip> {
  const code = VOICES[voice].code;
  const parts = splitForTts(text);
  const file = path.resolve(dir, `${name}.mp3`);
  if (parts.length === 1) {
    writeFileSync(file, await requestOnce(parts[0]!, code));
  } else {
    const pieces: string[] = [];
    for (let i = 0; i < parts.length; i += 1) {
      const piece = path.resolve(dir, `${name}-p${i}.mp3`);
      writeFileSync(piece, await requestOnce(parts[i]!, code));
      pieces.push(piece);
    }
    const list = path.resolve(dir, `${name}-list.txt`);
    const asLine = (p: string): string => `file '${p.split('\\').join('/').split("'").join("'\\''")}'`;
    writeFileSync(list, pieces.map(asLine).join('\n'));
    await ffmpeg(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', file], 60_000);
  }
  return { file, durationSec: await audioDuration(file) };
}
