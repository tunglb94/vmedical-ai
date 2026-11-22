import { AbsoluteFill, continueRender, delayRender, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { useEffect, useMemo, useState } from 'react';
import { CatmullRomCurve3, DoubleSide, MeshBasicMaterial, PlaneGeometry, ShaderMaterial, Texture, TextureLoader, TubeGeometry, Vector3 } from 'three';

// Bài thử kiểu video giải thích: A) ảnh sông có nước chảy thật bằng shader, B) khối nước 3D xoáy lõm.
const A = 210;
const B = 240;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const NOISE = `
float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hs(i), hs(i+vec2(1,0)), f.x), mix(hs(i+vec2(0,1)), hs(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a*vn(p); p *= 2.03; a *= 0.5; } return s; }`;

function Label({ x, y, text, from, color = '#fff', size = 34 }: { x: number; y: number; text: string; from: number; color?: string; size?: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - from, fps, config: { damping: 13, stiffness: 170 } });
  if (frame < from) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, fontFamily: 'Arial Black, Arial, sans-serif', fontSize: size, color, textAlign: 'center', lineHeight: 1.05, textShadow: '0 2px 10px rgba(0,0,0,0.75)', whiteSpace: 'pre' }}>
      {text}
    </div>
  );
}

function Caption({ text }: { text: string }) {
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 70 }}>
      <div style={{ fontFamily: 'Arial Black, Arial', fontSize: 52, color: '#fff', textShadow: '0 3px 14px rgba(0,0,0,0.9)' }}>{text}</div>
    </AbsoluteFill>
  );
}

// ---------- Cảnh A: ảnh sông, nước chảy vòng qua đá theo công thức dòng chảy quanh vật tròn ----------
const RX = 971;
const RY = 563;
const IMG_W = 1920;
const IMG_H = 1097;

const riverFrag = `
uniform sampler2D uImg; uniform float uT; uniform vec2 uRock; uniform float uAsp; varying vec2 vUv;
${NOISE}
const float R = 0.16;
vec2 flowAt(vec2 uv){
  vec2 p = uv - uRock; p.x *= uAsp; float r2 = dot(p,p);
  if (r2 < R*R) return vec2(0.0);
  float X = -p.y, Y = p.x, r4 = r2*r2, R2 = R*R;      // trục X' theo hướng nước (xuống dưới)
  float u = 1.0 - R2*(X*X - Y*Y)/r4; float v = -2.0*R2*X*Y/r4;
  return vec2(v, -u);
}
void main(){
  vec4 base = texture2D(uImg, vUv);
  vec2 p = vUv - uRock; p.x *= uAsp; float r = length(p);
  float lum = dot(base.rgb, vec3(0.333));
  float water = smoothstep(0.02, 0.10, base.g - base.r);
  float foam = smoothstep(0.70, 0.88, lum) * smoothstep(0.55, 0.22, r) * step(R*1.08, r);
  float m = clamp(water + foam, 0.0, 1.0);
  vec2 fl = flowAt(vUv); vec2 off = vec2(fl.x/uAsp, fl.y) * 0.03;
  float ph0 = fract(uT*0.55), ph1 = fract(uT*0.55 + 0.5);
  vec2 jit = (vec2(fbm(vUv*8.0 + uT*0.4), fbm(vUv*8.0 - uT*0.4)) - 0.5) * 0.008;
  vec4 c0 = texture2D(uImg, vUv - off*ph0 + jit), c1 = texture2D(uImg, vUv - off*ph1 + jit);
  float w0 = 1.0 - abs(2.0*ph0 - 1.0);
  vec3 col = mix(c1.rgb, c0.rgb, w0);
  vec2 q = vUv*vec2(uAsp, 1.0);
  float rip = fbm(q*22.0 + vec2(0.0, uT*1.4));
  float glint = smoothstep(0.70, 0.78, fbm(q*38.0 + vec2(0.0, uT*4.0))) * water * 0.3;
  col = col*(0.9 + 0.2*rip) + glint;
  gl_FragColor = vec4(mix(base.rgb, col, m), 1.0);
}`;

function RiverPlane({ t }: { t: number }) {
  const [handle] = useState(() => delayRender('tải ảnh sông'));
  const [tex, setTex] = useState<Texture | null>(null);
  useEffect(() => {
    new TextureLoader().loadAsync(staticFile('explainer/river.png')).then(setTex);
  }, []);
  // ThreeCanvas chỉ vẽ khi đổi khung; ảnh tải xong muộn thì phải tự vẽ lại một lần rồi mới cho chụp.
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    if (!tex) return;
    gl.render(scene, camera);
    continueRender(handle);
  }, [tex, gl, scene, camera, handle]);
  const mat = useMemo(() => new ShaderMaterial({
    uniforms: { uImg: { value: null }, uT: { value: 0 }, uRock: { value: [RX / IMG_W, 1 - (RY + 8) / IMG_H] }, uAsp: { value: IMG_W / IMG_H } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: riverFrag,
  }), []);
  mat.uniforms.uImg!.value = tex;
  mat.uniforms.uT!.value = t;
  if (!tex) return null;
  return <mesh material={mat} position={[0, (1080 - IMG_H) / 2 + 8, 0]}><planeGeometry args={[IMG_W, IMG_H]} /></mesh>;
}

function Fish({ x, y, s, phase, frame }: { x: number; y: number; s: number; phase: number; frame: number }) {
  const wig = Math.sin(frame * 0.35 + phase) * 14;
  const dx = Math.sin(frame * 0.03 + phase) * 10;
  const dy = Math.cos(frame * 0.025 + phase) * 8;
  return (
    <g transform={`translate(${x + dx} ${y + dy}) scale(${s})`} opacity={0.9}>
      <ellipse cx={4} cy={6} rx={11} ry={30} fill="#000" opacity={0.25} />
      <ellipse cx={0} cy={0} rx={10} ry={28} fill="#26322a" />
      <g transform={`rotate(${wig} 0 24)`}><path d="M0 22 L-11 44 L11 44 Z" fill="#33402f" /></g>
    </g>
  );
}

function River() {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const zoom = interpolate(frame, [0, A], [1.1, 1.0]);
  const draw = (start: number) => interpolate(frame, [start, start + 40], [1, 0], clamp);
  const flow = -frame * 0.012;
  const lines = [-1, 1].flatMap((side) => [0, 1, 2].map((k) => {
    const off = 190 + k * 70;
    const x0 = RX + side * (40 + k * 60);
    return `M${x0} -20 C${x0} 250, ${RX + side * off} ${RY - 260}, ${RX + side * off} ${RY} S${RX + side * (70 + k * 40)} ${RY + 360}, ${RX + side * (60 + k * 50)} 1100`;
  }));
  const seam = [-1, 1].map((side) => `M${RX + side * 150} ${RY + 60} C${RX + side * 170} ${RY + 260}, ${RX + side * 90} ${RY + 420}, ${RX} ${RY + 520}`);
  const seamOn = interpolate(frame, [110, 150], [1, 0], clamp);
  const lineFade = interpolate(frame, [150, 175], [1, 0.35], clamp);
  const chevrons = [-1, 1].flatMap((side) => [0, 1, 2, 3].map((k) => {
    const y = ((frame * 4 + k * 260) % 1040) - 40;
    return { x: RX + side * 330, y, o: Math.sin((y / 1040) * Math.PI) };
  }));
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#000' }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${RX}px ${RY}px` }}>
        <ThreeCanvas width={width} height={height} camera={{ fov: 50, near: 1, far: 5000, position: [0, 0, 540 / Math.tan((25 * Math.PI) / 180)] }}>
          <RiverPlane t={frame / fps} />
        </ThreeCanvas>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <Fish x={RX - 35} y={RY + 250} s={1.7} phase={0} frame={frame} />
          <Fish x={RX + 30} y={RY + 320} s={1.45} phase={2} frame={frame} />
          <Fish x={RX - 5} y={RY + 400} s={1.2} phase={4} frame={frame} />
          {chevrons.map((c, i) => <path key={i} d={`M${c.x - 22} ${c.y - 12} L${c.x} ${c.y + 8} L${c.x + 22} ${c.y - 12}`} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={c.o * 0.8 * (frame > 30 ? 1 : 0)} />)}
          <g opacity={lineFade}>
            {lines.map((d, i) => (
              <g key={i}>
                <path d={d} pathLength={1} fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={4} strokeDasharray="1 1" strokeDashoffset={draw(20 + i * 6)} />
                <path d={d} pathLength={1} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeDasharray="0.03 0.09" strokeDashoffset={flow + i * 0.02} opacity={frame > 60 + i * 6 ? 0.9 : 0} />
              </g>
            ))}
          </g>
          {seam.map((d, i) => <path key={i} d={d} pathLength={1} fill="none" stroke="#ffd24a" strokeWidth={7} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={seamOn} />)}
        </svg>
      </AbsoluteFill>
      <Label x={RX - 420} y={RY - 120} text={'FAST\nWATER'} from={70} />
      <Label x={RX + 420} y={RY - 120} text={'FAST\nWATER'} from={76} />
      <Label x={RX - 260} y={RY + 300} text={'CALM\nWATER'} from={100} />
      <Label x={RX + 300} y={RY + 380} text="THE SEAM" from={140} color="#ffd24a" />
      <Caption text={frame < 100 ? 'The rock splits the current…' : frame < 140 ? '…and leaves calm water behind it.' : 'Fish wait on the seam.'} />
    </AbsoluteFill>
  );
}

// ---------- Cảnh B: khối nước cắt ngang ----------
const SIZE = 4;
const DEPTH = 2.4;

const sideFrag = `
uniform float uT; varying float vy; varying float vh;
${NOISE}
void main(){
  float d = clamp((vy + ${(DEPTH / 2).toFixed(2)}) / ${DEPTH.toFixed(2)}, 0.0, 1.0);
  vec3 deep = vec3(0.02,0.07,0.20), mid = vec3(0.04,0.28,0.52), top = vec3(0.30,0.70,0.86);
  vec3 c = mix(deep, mid, smoothstep(0.0, 0.75, d)); c = mix(c, top, smoothstep(0.80, 1.0, d));
  float caus = pow(fbm(vec2(vh*3.0 + uT*0.25, vy*5.0 - uT*0.6)), 3.0) * smoothstep(0.55, 1.0, d);
  float rays = pow(vn(vec2(vh*4.0 + uT*0.12, 0.5)), 4.0) * smoothstep(0.25, 1.0, d);
  float th = 0.55 + 0.02*sin(vh*3.0 + uT);
  float line = smoothstep(0.015, 0.0, abs(d - th));
  vec2 g = vec2(vh*70.0, vy*70.0 - uT*5.0);
  float speck = step(0.985, hs(floor(g))) * smoothstep(0.45, 0.0, length(fract(g) - 0.5)) * (0.3 + 0.7*d);
  c += caus*0.9 + rays*0.25 + line*0.18 + speck*0.55;
  gl_FragColor = vec4(c, 1.0);
}`;

const surfFrag = `
uniform float uT; uniform float uDip; varying vec2 vP; varying vec3 vW;
${NOISE}
float H(vec2 p){ float r = length(p); return -uDip*exp(-r*r*0.9) + 0.03*fbm(p*3.0 + uT*0.35) + 0.015*fbm(p*8.0 - uT*0.7); }
void main(){
  float e = 0.01;
  vec3 N = normalize(vec3(H(vP - vec2(e,0.0)) - H(vP + vec2(e,0.0)), 2.0*e, H(vP - vec2(0.0,e)) - H(vP + vec2(0.0,e))));
  vec3 L = normalize(vec3(0.5, 1.0, 0.3)); vec3 V = normalize(cameraPosition - vW);
  float r = length(vP), a = atan(vP.y, vP.x);
  vec3 base = mix(vec3(0.24,0.62,0.80), vec3(0.06,0.30,0.55), exp(-r*r*0.9) * min(uDip*2.5, 1.0));
  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(reflect(-L, N), V), 0.0), 80.0);
  float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  float swirl = smoothstep(0.7, 1.0, sin(a*3.0 + r*5.0 - uT*2.5 + fbm(vP*4.0)*2.0)) * exp(-r*0.6);
  vec3 c = base*(0.55 + 0.5*diff) + spec*0.9 + fres*0.25 + swirl*0.35;
  gl_FragColor = vec4(c, 1.0);
}`;

function Surface({ t }: { t: number }) {
  const { geo, mat } = useMemo(() => {
    const g = new PlaneGeometry(SIZE, SIZE, 160, 160);
    g.rotateX(-Math.PI / 2);
    const m = new ShaderMaterial({
      uniforms: { uT: { value: 0 }, uDip: { value: 0 } },
      side: DoubleSide,
      vertexShader: `uniform float uDip; varying vec2 vP; varying vec3 vW; void main(){ vec3 p = position; float r = length(p.xz);
        p.y -= uDip * exp(-r*r*0.9); vP = p.xz; vW = (modelMatrix * vec4(p,1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.0); }`,
      fragmentShader: surfFrag,
    });
    return { geo: g, mat: m };
  }, []);
  mat.uniforms.uT!.value = t;
  mat.uniforms.uDip!.value = interpolate(t, [1.0, 3.0], [0, 0.45], clamp);
  return <mesh geometry={geo} material={mat} position={[0, DEPTH / 2, 0]} />;
}

function Arrow({ t }: { t: number }) {
  const { tube, head } = useMemo(() => {
    const pts = Array.from({ length: 40 }, (_, i) => {
      const a = (i / 39) * Math.PI * 1.4;
      return new Vector3(Math.cos(a) * 1.25, 0, Math.sin(a) * 1.25);
    });
    const end = pts[pts.length - 1]!;
    const prev = pts[pts.length - 2]!;
    return { tube: new TubeGeometry(new CatmullRomCurve3(pts), 80, 0.05, 10, false), head: { end, dir: end.clone().sub(prev).normalize() } };
  }, []);
  const yaw = Math.atan2(head.dir.x, head.dir.z);
  return (
    <group position={[0, DEPTH / 2 + 0.35, 0]} rotation={[0, t * 0.9, 0]}>
      <mesh geometry={tube}><meshBasicMaterial color="#ffffff" /></mesh>
      <mesh position={head.end} rotation={[Math.PI / 2, 0, -yaw]}><coneGeometry args={[0.13, 0.32, 16]} /><meshBasicMaterial color="#ffffff" /></mesh>
    </group>
  );
}

function Rig({ t }: { t: number }) {
  const camera = useThree((s) => s.camera);
  const a = interpolate(t, [0, 8], [0.55, 0.95]);
  camera.position.set(Math.sin(a) * 8.2, 4.6 + Math.sin(t * 0.6) * 0.1, Math.cos(a) * 8.2);
  camera.lookAt(0, -0.1, 0);
  camera.updateProjectionMatrix();
  return null;
}

function Cube() {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  // Bỏ nắp trên của hộp (nhóm thứ 3) để thấy mặt nước lõm bên trong.
  const { side, mats } = useMemo(() => {
    const m = new ShaderMaterial({
      uniforms: { uT: { value: 0 } },
      vertexShader: 'varying float vy; varying float vh; void main(){ vy = position.y; vh = position.x + position.z; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: sideFrag,
    });
    const none = new MeshBasicMaterial({ visible: false });
    return { side: m, mats: [m, m, none, m, m, m] };
  }, []);
  side.uniforms.uT!.value = t;
  const grow = spring({ frame, fps, config: { damping: 15, stiffness: 90 } });
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 40%, #173a52, #07121c 75%)' }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 38, position: [5, 4.6, 6] }} gl={{ antialias: true, alpha: true }}>
        <Rig t={t} />
        <group scale={[grow, grow, grow]}>
          <mesh material={mats}><boxGeometry args={[SIZE, DEPTH, SIZE]} /></mesh>
          <Surface t={t} />
          <Arrow t={t} />
        </group>
      </ThreeCanvas>
      <Label x={960} y={130} text="COLD-CORE EDDY" from={20} color="#ffb547" size={52} />
      <Label x={1430} y={430} text={'surface sits\n10–20 cm lower\n(exaggerated)'} from={95} size={30} />
      <Caption text={frame < 90 ? 'Out at sea, the rock is a spinning eddy.' : 'It pulls the surface down and lifts cold water up.'} />
    </AbsoluteFill>
  );
}

export function Explainer() {
  const frame = useCurrentFrame();
  const fade = interpolate(frame, [A - 10, A, A + 10], [1, 0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ opacity: fade }}>
        <Sequence durationInFrames={A}><River /></Sequence>
        <Sequence from={A}><Cube /></Sequence>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

export const EXPLAINER = { fps: 30, width: 1920, height: 1080, durationInFrames: A + B };
