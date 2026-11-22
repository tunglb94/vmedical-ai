"""Sinh ảnh bằng Qwen-Image 2.1 Turbo trên ComfyUI tại máy (đẹp hơn Flux Schnell cho thumbnail và tranh vẽ).

Dùng: python scripts/gen-qwen.py "<prompt>" <seed> <file-ra.png> [rộng=1344] [cao=768]
Khoảng 20 giây một ảnh khi model đã nạp, lần đầu khoảng 66 giây. GPU phải rảnh.
"""
import json, shutil, sys, time, urllib.request
U='http://127.0.0.1:8188'
prompt, seed, dst = sys.argv[1], int(sys.argv[2]), sys.argv[3]
W = int(sys.argv[4]) if len(sys.argv) > 4 else 1344
H = int(sys.argv[5]) if len(sys.argv) > 5 else 768
prefix = 'yt_qwen'
w = {
 '1': {'class_type':'UnetLoaderGGUF','inputs':{'unet_name':'qwen-image-2.1-turbo-Q5_K_M.gguf'}},
 '2': {'class_type':'CLIPLoader','inputs':{'clip_name':'qwen3vl_8b_w4a8.safetensors','type':'qwen_image'}},
 '3': {'class_type':'VAELoader','inputs':{'vae_name':'qwen_image_2.1_vae_bf16.safetensors'}},
 '4': {'class_type':'ModelSamplingAuraFlow','inputs':{'model':['1',0],'shift':3.1}},
 '5': {'class_type':'CLIPTextEncode','inputs':{'clip':['2',0],'text':prompt}},
 '6': {'class_type':'CLIPTextEncode','inputs':{'clip':['2',0],'text':''}},
 '7': {'class_type':'EmptySD3LatentImage','inputs':{'width':W,'height':H,'batch_size':1}},
 '8': {'class_type':'KSampler','inputs':{'model':['4',0],'positive':['5',0],'negative':['6',0],'latent_image':['7',0],'seed':seed,'steps':8,'cfg':1.0,'sampler_name':'euler','scheduler':'simple','denoise':1.0}},
 '9': {'class_type':'VAEDecode','inputs':{'samples':['8',0],'vae':['3',0]}},
 '10': {'class_type':'SaveImage','inputs':{'images':['9',0],'filename_prefix':prefix}},
}
r = json.load(urllib.request.urlopen(urllib.request.Request(U+'/prompt', json.dumps({'prompt':w}).encode(), {'Content-Type':'application/json'})))
pid = r['prompt_id']; t0=time.time()
while True:
    h = json.load(urllib.request.urlopen(f'{U}/history/{pid}'))
    if pid in h:
        st = h[pid].get('status',{})
        if st.get('status_str')=='error': print('ERR', json.dumps(st)[:1500]); sys.exit(1)
        imgs = h[pid]['outputs'].get('10',{}).get('images',[])
        if imgs:
            shutil.copy(f"I:/ComfyUI/output/{imgs[0]['subfolder'] + '/' if imgs[0]['subfolder'] else ''}{imgs[0]['filename']}", dst)
            print(round(time.time()-t0,1), 's', dst); break
    time.sleep(2)
