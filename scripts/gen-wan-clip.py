"""Cho mascot cử động bằng Wan 2.2 TI2V-5B (GGUF) trên ComfyUI tại máy, ra chuỗi PNG trong suốt cho Remotion.

Dùng: python scripts/gen-wan-clip.py <mascot.png trong suốt> "<prompt cử động>" <thư-mục-ra> [số-khung=73] [seed=1]
Ảnh đặt lên nền xanh lá thuần (mascot V Medical không có màu xanh lá) → Wan sinh video 704×960, 24 khung/giây →
tách nền chroma key + khử viền xanh → <ra>/f000.png... GPU phải rảnh (AGENTS.md luật 4).
Model: unet/Wan2.2-TI2V-5B-Q8_0.gguf, text_encoders/umt5_xxl_fp8_e4m3fn_scaled.safetensors, vae/wan2.2_vae.safetensors.
"""
import io
import json
import os
import sys
import time
import urllib.request
import uuid

import numpy as np
from PIL import Image

U = 'http://127.0.0.1:8188'
src, motion, out = sys.argv[1], sys.argv[2], sys.argv[3]
frames = int(sys.argv[4]) if len(sys.argv) > 4 else 73
seed = int(sys.argv[5]) if len(sys.argv) > 5 else 1
W, H = 704, 960
GREEN = (0, 255, 0)
os.makedirs(out, exist_ok=True)

# 1. Mascot lên nền xanh, cao 86% khung, đứng sát đáy.
m = Image.open(src).convert('RGBA')
m.thumbnail((int(W * 0.9), int(H * 0.86)))
bg = Image.new('RGBA', (W, H), GREEN + (255,))
bg.alpha_composite(m, ((W - m.width) // 2, H - m.height - int(H * 0.04)))
buf = io.BytesIO()
bg.convert('RGB').save(buf, 'PNG')
name = f'vmed_{uuid.uuid4().hex[:8]}.png'
bnd = uuid.uuid4().hex
body = (f'--{bnd}\r\nContent-Disposition: form-data; name="image"; filename="{name}"\r\nContent-Type: image/png\r\n\r\n').encode() + buf.getvalue() + f'\r\n--{bnd}--\r\n'.encode()
urllib.request.urlopen(urllib.request.Request(U + '/upload/image', body, {'Content-Type': f'multipart/form-data; boundary={bnd}'}))

prompt = (f'{motion}. The cute 3D character keeps exactly the same design, colors and proportions. '
          'Static camera, plain solid pure green background, smooth natural animation, high quality.')
negative = ('camera movement, zoom, background change, color shift, morphing, deformed hands, extra limbs, '
            'extra fingers, blurry, flicker, text, watermark, low quality, distorted face')
w = {
    '1': {'class_type': 'UnetLoaderGGUF', 'inputs': {'unet_name': 'Wan2.2-TI2V-5B-Q8_0.gguf'}},
    '2': {'class_type': 'CLIPLoader', 'inputs': {'clip_name': 'umt5_xxl_fp8_e4m3fn_scaled.safetensors', 'type': 'wan'}},
    '3': {'class_type': 'VAELoader', 'inputs': {'vae_name': 'wan2.2_vae.safetensors'}},
    '4': {'class_type': 'ModelSamplingSD3', 'inputs': {'model': ['1', 0], 'shift': 8.0}},
    '5': {'class_type': 'CLIPTextEncode', 'inputs': {'clip': ['2', 0], 'text': prompt}},
    '6': {'class_type': 'CLIPTextEncode', 'inputs': {'clip': ['2', 0], 'text': negative}},
    '7': {'class_type': 'LoadImage', 'inputs': {'image': name}},
    '8': {'class_type': 'Wan22ImageToVideoLatent', 'inputs': {'vae': ['3', 0], 'width': W, 'height': H, 'length': frames, 'batch_size': 1, 'start_image': ['7', 0]}},
    '9': {'class_type': 'KSampler', 'inputs': {'model': ['4', 0], 'positive': ['5', 0], 'negative': ['6', 0], 'latent_image': ['8', 0], 'seed': seed,
                                              'steps': 20, 'cfg': 5.0, 'sampler_name': 'uni_pc', 'scheduler': 'simple', 'denoise': 1.0}},
    '10': {'class_type': 'VAEDecode', 'inputs': {'samples': ['9', 0], 'vae': ['3', 0]}},
    '11': {'class_type': 'SaveImage', 'inputs': {'images': ['10', 0], 'filename_prefix': 'vmed_wan'}},
}
r = json.load(urllib.request.urlopen(urllib.request.Request(U + '/prompt', json.dumps({'prompt': w}).encode(), {'Content-Type': 'application/json'})))
pid, t0 = r['prompt_id'], time.time()
while True:
    h = json.load(urllib.request.urlopen(f'{U}/history/{pid}'))
    if pid in h and h[pid].get('outputs'):
        break
    if pid in h and h[pid].get('status', {}).get('status_str') == 'error':
        sys.exit('ComfyUI lỗi: ' + json.dumps(h[pid]['status'])[:1500])
    time.sleep(3)
imgs = h[pid]['outputs']['11']['images']
print(f'sinh {len(imgs)} khung trong {time.time() - t0:.0f}s', flush=True)

# 2. Tách nền xanh, khử viền xanh còn sót.
for i, im in enumerate(imgs):
    q = f"filename={im['filename']}&subfolder={im['subfolder']}&type={im['type']}"
    a = np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(f'{U}/view?{q}').read())).convert('RGB')).astype(np.int32)  # int16 tràn số khi nhân 255
    r_, g_, b_ = a[..., 0], a[..., 1], a[..., 2]
    key = g_ - np.maximum(r_, b_)                       # độ "xanh trội"
    alpha = np.clip(255 - (key - 40) * 255 // 60, 0, 255)  # xanh trội > 100 → trong suốt, < 40 → đặc
    g2 = np.minimum(g_, np.maximum(r_, b_) + 12)          # khử ánh xanh trên viền
    rgba = np.dstack([r_, g2, b_, alpha]).clip(0, 255).astype(np.uint8)
    Image.fromarray(rgba, 'RGBA').save(os.path.join(out, f'f{i:03d}.png'))
print('xong', out)
