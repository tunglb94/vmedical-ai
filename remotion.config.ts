import { Config } from '@remotion/cli/config';
Config.setPublicDir('./assets');
// Mặc định Chrome vẽ WebGL bằng CPU (SwiftShader). Vulkan dùng GPU thật: cảnh 3D render nhanh gấp 3 (đo 22/11/2026).
Config.setChromiumOpenGlRenderer('vulkan');
