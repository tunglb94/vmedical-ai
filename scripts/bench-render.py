"""Đo tài nguyên khi render một composition Remotion.

Dùng: python scripts/bench-render.py <CompositionId> [--concurrency=4]
In ra: thời gian, giây render cho mỗi giây video, CPU, RAM, GPU, VRAM (đỉnh và trung bình).
VRAM là tổng của cả card, nên in thêm mức nền trước khi render để trừ ra.
"""
import subprocess, sys, time, json, os, tempfile
import psutil

comp = sys.argv[1]
extra = sys.argv[2:] or ['--concurrency=4']
out = os.path.join(tempfile.gettempdir(), f'bench-{comp}.mp4')


def gpu():
    r = subprocess.run(['nvidia-smi', '--query-gpu=utilization.gpu,memory.used', '--format=csv,noheader,nounits'], capture_output=True, text=True)
    u, m = r.stdout.strip().split(', ')
    return int(u), int(m)


def tree_ram(p):
    try:
        procs = [p] + p.children(recursive=True)
        return sum(x.memory_info().rss for x in procs if x.is_running()) / 2**30
    except psutil.Error:
        return 0.0


_, vram0 = gpu()
psutil.cpu_percent(None)
t0 = time.time()
proc = subprocess.Popen(f'npx remotion render remotion/index.ts {comp} "{out}" --muted --log=error ' + ' '.join(extra), shell=True)
ps = psutil.Process(proc.pid)
s = {'cpu': [], 'ram': [], 'gpu': [], 'vram': []}
while proc.poll() is None:
    time.sleep(1)
    u, m = gpu()
    s['cpu'].append(psutil.cpu_percent(None))
    s['ram'].append(tree_ram(ps))
    s['gpu'].append(u)
    s['vram'].append(m - vram0)
wall = time.time() - t0
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout or 0)
avg = lambda k: round(sum(s[k]) / max(len(s[k]), 1), 1)
print(json.dumps({
    'comp': comp, 'video_s': round(dur, 1), 'wall_s': round(wall, 1), 'sec_per_video_sec': round(wall / dur, 2) if dur else None,
    'cpu_avg_%': avg('cpu'), 'cpu_max_%': max(s['cpu'], default=0),
    'ram_max_GB': round(max(s['ram'], default=0), 2), 'gpu_avg_%': avg('gpu'), 'gpu_max_%': max(s['gpu'], default=0),
    'vram_extra_max_MB': max(s['vram'], default=0), 'vram_base_MB': vram0, 'size_MB': round(os.path.getsize(out) / 2**20, 1),
}, ensure_ascii=False))
