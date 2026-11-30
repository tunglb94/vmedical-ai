"""Sinh lại ảnh bìa cho các tập V Medical: bản ngang 1280x720 cho YouTube và bản dọc 1080x1920 cho TikTok.

Dùng: python scripts/gen-thumbs.py [<ep> ...]      (không truyền gì thì làm hết các tập có trong out/)
Ghi ra out/<ep>/thumbnail.jpg và out/<ep>/thumbnail-tiktok.jpg, cả hai dưới 2 MB.
Khuôn ảnh bìa nằm trong remotion/Root.tsx (Still ThumbVMed0X và ThumbVMed0XV); sửa chữ thì sửa ở đó.
Chạy một mình, đừng chạy cùng lúc với render video (xem AGENTS.md mục dọn ổ đĩa).
"""
import subprocess
import sys
from pathlib import Path

EPS = {
    'vmed01-nang': '01', 'vmed02-ultherapy': '02', 'vmed03-tra-sua': '03',
    'vmed04-dien-thoai': '04', 'vmed05-quan-he': '05', 'vmed06-kem-tron': '06',
}
want = sys.argv[1:] or [e for e in EPS if (Path('out') / e).is_dir()]
tmp = Path('out/_thumb-tmp')
tmp.mkdir(parents=True, exist_ok=True)


def still(comp, png):
    subprocess.run(['npx.cmd', 'remotion', 'still', 'remotion/index.ts', comp, str(png)], check=True)


def to_jpg(png, dst):
    """JPG chất lượng cao, hạ dần nếu quá 2 MB (giới hạn thumbnail của YouTube)."""
    for q in (2, 4, 6, 8):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(png), '-q:v', str(q), str(dst)], check=True)
        if dst.stat().st_size < 2 * 1024 * 1024:
            return
    print(f'  ! {dst.name} vẫn trên 2 MB')


for ep in want:
    n = EPS.get(ep)
    if not n:
        print(f'{ep}: chưa khai trong EPS, bỏ qua')
        continue
    out = Path('out') / ep
    out.mkdir(parents=True, exist_ok=True)
    for comp, dst in ((f'ThumbVMed{n}', out / 'thumbnail.jpg'), (f'ThumbVMed{n}V', out / 'thumbnail-tiktok.jpg')):
        png = tmp / f'{comp}.png'
        still(comp, png)
        to_jpg(png, dst)
        print(f'{ep}: {dst} ({dst.stat().st_size // 1024} KB)', flush=True)
print('xong')
