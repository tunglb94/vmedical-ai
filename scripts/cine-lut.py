"""Tạo LUT .cube tông điện ảnh (teal-orange nhẹ, giữ màu da) để áp bằng ffmpeg libplacebo trên GPU.
Dùng: python scripts/cine-lut.py <ra.cube>
Áp:   ffmpeg -init_hw_device vulkan -i in.mp4 -vf "libplacebo=lut=<ra.cube>:format=yuv420p" -c:v h264_nvenc ...
"""
import sys
import numpy as np

N = 33


def grade(rgb):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    L = 0.2126 * r + 0.7152 * g + 0.0722 * b
    # Da người: đỏ > lục > lam, độ bão hoà vừa phải. Vùng này ít bị nhuộm teal.
    skin = np.clip((r - g) * 6, 0, 1) * np.clip((g - b) * 8, 0, 1) * np.clip(1 - (r - b - 0.45) * 4, 0, 1)
    x = rgb * 0.93  # hạ phơi sáng: tường trắng bớt chói
    x = x + np.array([-0.006, -0.006, -0.004])  # bỏ ám tím của phòng
    s = x * x * (3 - 2 * np.clip(x, 0, 1))  # cong S tăng tương phản
    x = x + (s - x) * 0.45
    ws = ((1 - L) ** 2)[..., None] * (1 - 0.7 * skin[..., None])
    wh = (L ** 2)[..., None]
    x = x + ws * np.array([-0.045, 0.0, 0.04]) + wh * np.array([0.035, 0.004, -0.025])
    x = x + skin[..., None] * np.array([0.03, 0.0, -0.01])  # da ấm lại sau khi nhuộm
    Lx = (0.2126 * x[..., 0] + 0.7152 * x[..., 1] + 0.0722 * x[..., 2])[..., None]
    red = np.clip((r - g - 0.25) * 4, 0, 1) * (1 - skin)  # đỏ đậm không phải da (rèm)
    sat = (0.86 + 0.2 * skin - 0.2 * red)[..., None]  # nền nhạt màu, da giữ ấm
    x = Lx + (x - Lx) * sat
    x = 0.025 + x * 0.965  # đen hơi nâng, kiểu phim
    return np.clip(x, 0, 1)


if __name__ == '__main__':
    v = np.linspace(0, 1, N)
    b, g, r = np.meshgrid(v, v, v, indexing='ij')  # .cube: đỏ chạy nhanh nhất
    out = grade(np.stack([r, g, b], -1)).reshape(-1, 3)
    assert out.shape == (N ** 3, 3) and np.isfinite(out).all()
    with open(sys.argv[1], 'w') as f:
        f.write(f'TITLE "cine"\nLUT_3D_SIZE {N}\n')
        f.writelines(f'{a:.5f} {c:.5f} {d:.5f}\n' for a, c, d in out)
    print(sys.argv[1])
