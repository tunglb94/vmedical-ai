"""Giọng đọc tiếng Việt tại máy bằng VieNeu-TTS v3 Turbo (ONNX, chạy CPU). Mỗi đoạn trong beats.json thành <out>/b<i>.mp3. Có sẵn thì bỏ qua.

Dùng: .venv-vn/Scripts/python.exe scripts/tts-vieneu.py episodes/<ep>/beats.json assets/<ep>/vo ["Ngọc Linh"] [speed=1.0]
Giọng nữ nhẹ nhàng cho mascot V Medical: "Ngọc Linh" (kể chuyện, diễn cảm), "Thục Đoan" (miền Nam, ngọt ngào), "Trúc Ly" (trẻ, nhẹ).
Bỏ trống giọng thì lấy "voice_vn" trong beats.json, không có nữa thì "Ngọc Linh".

Nhân bản giọng: thêm "voice_ref": "<đường dẫn file tiếng mẫu>" ở cấp tập trong beats.json. Đổi file thì tự thu lại cả tập.

Nhấn nhá từng câu (tuỳ chọn, trong beat): "speed" nhân với tốc độ chung, "pitch" lên/xuống bán cung (+1, -1.5...),
"temp" độ biến hoá giọng của model (mặc định lấy "temp" cấp tập, không có thì 0.8; cao hơn thì nhiều cảm xúc hơn nhưng dễ lạc giọng).
Thẻ cảm xúc chèn thẳng vào text: [cười], [thở dài], [hắng giọng] (thử nghiệm). Tốc độ và cao độ xử lý bằng ffmpeg rubberband.
"""
import hashlib, json, os, subprocess, sys
import numpy as np, soundfile as sf
from vieneu import Vieneu

spec_path, out = sys.argv[1], sys.argv[2]
spec = json.load(open(spec_path, encoding="utf-8"))
voice = sys.argv[3] if len(sys.argv) > 3 else spec.get("voice_vn", "Ngọc Linh")
speed = float(sys.argv[4]) if len(sys.argv) > 4 else float(spec.get("speed", 1.0))
os.makedirs(out, exist_ok=True)

cpu = os.cpu_count() or 4
model = Vieneu(mode="v3turbo", backend="onnx", precision="int8", threads=max(1, min(cpu - 2, 10)))

# Nhân bản giọng: đặt "voice_ref" trong beats.json trỏ tới file tiếng mẫu (mp3/wav, giọng sạch, vài chục giây).
# VieNeu tự khử nhiễu, cắt lặng rồi rút đặc trưng giọng; không cần chép lời của file mẫu.
ref = spec.get("voice_ref")
if ref:
    if not os.path.exists(ref):
        sys.exit(f"khong thay file giong mau: {ref}")
    voice = model.add_voice("vmed_clone", ref, denoise=True)
    print(f"da nap giong mau tu {ref}", flush=True)

# Vân tay từng câu: sửa kịch bản làm lệch chỉ số beat, dùng lại b<i>.mp3 theo chỉ số sẽ gán nhầm tiếng đọc cho câu khác.
stamp_path = os.path.join(out, "voices.json")
stamps = json.load(open(stamp_path, encoding="utf-8")) if os.path.exists(stamp_path) else {}
def fingerprint(b):
    sig = f'{ref}:{os.path.getmtime(ref):.0f}' if ref else voice  # đổi file giọng mẫu thì thu lại hết
    key = f'{b["text"].strip()}|{sig}|{speed}|{b.get("speed", 1.0)}|{b.get("pitch", 0)}|{b.get("temp", spec.get("temp", 0.8))}'
    return hashlib.sha1(key.encode("utf-8")).hexdigest()[:12]

for i, b in enumerate(spec["beats"]):
    mp3 = os.path.join(out, f"b{i}.mp3")
    fp = fingerprint(b)
    if os.path.exists(mp3) and stamps.get(f"b{i}") == fp:
        continue
    stamps[f"b{i}"] = fp
    temp = float(b.get("temp", spec.get("temp", 0.8)))
    audio = np.asarray(model.infer(b["text"].strip(), voice=voice, temperature=temp), dtype=np.float32)
    wav = mp3[:-4] + ".wav"
    sf.write(wav, audio, 48000)
    # Cắt lặng đầu cuối như tts-kokoro.py: lặng thừa làm tụt tốc độ đọc đo được.
    af = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
    tempo, pitch = speed * float(b.get("speed", 1.0)), float(b.get("pitch", 0))
    if abs(tempo - 1.0) >= 0.02 or pitch:
        af = f"rubberband=tempo={tempo}:pitch={2 ** (pitch / 12)}:formant=preserved," + af
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-af", af, "-b:a", "192k", mp3], check=True)
    os.remove(wav)
    json.dump(stamps, open(stamp_path, "w", encoding="utf-8"))
    print(f"b{i} {len(audio) / 48000:.1f}s", flush=True)

for k in [k for k in stamps if int(k[1:]) >= len(spec["beats"])]:  # kịch bản ngắn lại: bỏ câu thừa
    stamps.pop(k)
    f = os.path.join(out, f"{k}.mp3")
    if os.path.exists(f):
        os.remove(f)
json.dump(stamps, open(stamp_path, "w", encoding="utf-8"))
