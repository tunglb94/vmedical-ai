"""Cắt một tập thành nhiều phần dọc 9:16 cho TikTok: video 16:9 ở giữa, nền là chính video làm mờ, chữ tiêu đề + "PART x/n" phía trên,
dòng dẫn về YouTube phía dưới. Mã hoá bằng GPU (NVENC).
Dùng: python scripts/tiktok-parts.py <video.mp4> <cuts.json (giây, n+1 mốc)> <thư-mục-ra> "<TIÊU ĐỀ>" [watermark.png]
Có watermark: gắn luôn watermark mờ trôi trong vùng video giữa (y 656-1264) trong cùng một lần mã hoá -> part<i>-wm.mp4.
Các phần chạy song song (NVENC nhiều phiên); nền mờ làm ở độ phân giải thấp rồi phóng lên cho nhẹ CPU.
"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
src, cuts, out, title = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3], sys.argv[4]
font = 'assets/fonts/fredoka.ttf'
n = len(cuts) - 1
wm = sys.argv[5] if len(sys.argv) > 5 else None
def one(i):
    a, b = cuts[i], cuts[i + 1]
    txt = lambda s, y, size: f"drawtext=fontfile={font}:text='{s}':fontsize={size}:fontcolor=white:borderw=8:bordercolor=0x1d140c:x=(w-text_w)/2:y={y}"
    vf = (f"[0:v]split[a][b];[a]scale=270:480:force_original_aspect_ratio=increase,crop=270:480,boxblur=6:2,eq=brightness=-0.08,scale=1080:1920[bg];"
          f"[b]scale=1080:-2[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,"
          + ",".join([txt(title, 300, 62), txt(f'PART {i + 1}/{n}', 390, 120), txt('Full video on YouTube', 1430, 50), txt('History in a Hoodie', 1500, 62)]))
    if wm:  # watermark trôi kiểu logo DVD, chỉ trong vùng video 16:9 ở giữa
        vf += "[v];[v][1:v]overlay=x='abs(mod(t*70\,2*(W-w))-(W-w))':y='656+abs(mod(t*41\,2*(608-h))-(608-h))'"
    dst = os.path.join(out, f'part{i + 1}{"-wm" if wm else ""}.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.2f}', '-t', f'{b - a:.2f}', '-i', src, *(['-i', wm] if wm else []), '-filter_complex', vf,
                    '-c:v', 'h264_nvenc', '-preset', 'p6', '-b:v', '5M', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', dst], check=True)
    print(dst, f'{(b - a) / 60:.1f} phút', flush=True)
with ThreadPoolExecutor(max_workers=min(n, 5)) as ex: list(ex.map(one, range(n)))
