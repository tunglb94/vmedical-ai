"""Sinh bản đồ độ sâu cho một ảnh: python scripts/make-depth.py src.jpg out_depth.png
Cần: pip install torch transformers pillow numpy
"""
import sys, numpy as np
from PIL import Image
from transformers import pipeline

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB")
depth = pipeline("depth-estimation", model="depth-anything/Depth-Anything-V2-Small-hf", device=0)(im)["depth"]
a = np.array(depth, dtype=np.float32)
a = (a - a.min()) / max(np.ptp(a), 1e-6)
Image.fromarray((a * 255).astype(np.uint8)).save(out)
print("ok", im.size)
