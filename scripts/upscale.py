"""Phóng to ảnh hoạt hình bằng RealESRGAN anime (ComfyUI, GPU) rồi thu về hệ số mong muốn (mặc định x2).
Dùng: python scripts/upscale.py <vào.png> <ra.png> [hệ số=2]
"""
import json, shutil, sys, time, urllib.request, os
from PIL import Image
U = 'http://127.0.0.1:8188'
src, dst = sys.argv[1], sys.argv[2]
factor = float(sys.argv[3]) if len(sys.argv) > 3 else 2
name = 'yt_up_' + os.path.basename(src)
shutil.copy(src, f'I:/ComfyUI/input/{name}')
w = {
 '1': {'class_type': 'LoadImage', 'inputs': {'image': name}},
 '2': {'class_type': 'UpscaleModelLoader', 'inputs': {'model_name': 'RealESRGAN_x4plus_anime_6B.pth'}},
 '3': {'class_type': 'ImageUpscaleWithModel', 'inputs': {'upscale_model': ['2', 0], 'image': ['1', 0]}},
 '4': {'class_type': 'SaveImage', 'inputs': {'images': ['3', 0], 'filename_prefix': 'yt_up'}},
}
pid = json.load(urllib.request.urlopen(urllib.request.Request(U + '/prompt', json.dumps({'prompt': w}).encode(), {'Content-Type': 'application/json'})))['prompt_id']
while True:
    h = json.load(urllib.request.urlopen(f'{U}/history/{pid}'))
    if pid in h:
        st = h[pid].get('status', {})
        if st.get('status_str') == 'error': sys.exit('ERR ' + json.dumps(st)[:800])
        im = h[pid]['outputs']['4']['images'][0]
        big = Image.open(f"I:/ComfyUI/output/{im['subfolder'] + '/' if im['subfolder'] else ''}{im['filename']}")
        src_w, src_h = Image.open(src).size
        big.resize((round(src_w * factor), round(src_h * factor)), Image.LANCZOS).save(dst)
        print(dst, big.size, '->', round(src_w * factor), round(src_h * factor)); break
    time.sleep(1)
