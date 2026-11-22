import { staticFile } from 'remotion';

// Đường dẫn tài sản: khi render dùng staticFile; khi xem trước trong dashboard (Remotion Player),
// trang đặt window.__YT_ASSET_BASE = '/yt-assets' và server phục vụ thư mục assets ở đó.
export const asset = (p: string): string => {
  const base = typeof window !== 'undefined' ? (window as unknown as { __YT_ASSET_BASE?: string }).__YT_ASSET_BASE : undefined;
  return base ? `${base}/${p}` : staticFile(p);
};
