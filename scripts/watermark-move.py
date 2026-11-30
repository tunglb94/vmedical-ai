"""Gắn watermark mờ trôi nảy khắp khung (kiểu logo DVD) để chống lấy cắp video. Mã hoá GPU (NVENC).
Dùng: python scripts/watermark-move.py <vào.mp4> <ra.mp4> [watermark.png] [y_trên y_dưới]
y_trên/y_dưới: giới hạn vùng trôi theo chiều dọc (mặc định cả khung). Phần TikTok dọc: 656 1264 = đúng vùng video 16:9 ở giữa,
để cắt khung giữa ra cũng không thoát watermark.
"""
import subprocess, sys
src, dst = sys.argv[1], sys.argv[2]
wm = sys.argv[3] if len(sys.argv) > 3 and sys.argv[3] != '-' else 'assets/brand-hih/watermark-moving.png'
y0, y1 = (sys.argv[4], sys.argv[5]) if len(sys.argv) > 5 else ('0', 'H')
# x, y nảy qua lại giữa mép trái/phải, trên/dưới với tốc độ khác nhau để quỹ đạo không lặp lại sớm
x = 'abs(mod(t*70\,2*(W-w))-(W-w))'
y = f'{y0}+abs(mod(t*41\,2*({y1}-{y0}-h))-({y1}-{y0}-h))'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-i', wm, '-filter_complex', f'[0:v][1:v]overlay=x={x}:y={y}',
                '-c:v', 'h264_nvenc', '-preset', 'p6', '-b:v', '5M', '-c:a', 'copy', '-movflags', '+faststart', dst], check=True)
print(dst)
