import { AbsoluteFill, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { useMemo } from 'react';
import { Color, DoubleSide, MeshBasicMaterial, PlaneGeometry, ShaderMaterial, TubeGeometry, CatmullRomCurve3, Vector3 } from 'three';

// Bài thử kiểu video giải thích: A) ảnh sông + dòng chảy vẽ dần, B) khối nước 3D xoáy lõm.
const A = 210;
const B = 240;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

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

// Cảnh A. Đá ở (971, 563) trên khung 1920x1080, nước chảy từ trên xuống.
const RX = 971;
const RY = 563;
function River() {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, A], [1.08, 1.0]);
  const draw = (start: number) => interpolate(frame, [start, start + 40], [1, 0], clamp);
  const flow = -frame * 0.012;
  // Mỗi đường đi từ trên xuống, tách ra quanh đá rồi khép lại phía dưới.
  const lines = [-1, 1].flatMap((side) => [0, 1, 2].map((k) => {
    const off = 190 + k * 70;
    const x0 = RX + side * (40 + k * 60);
    return `M${x0} -20 C${x0} 250, ${RX + side * off} ${RY - 260}, ${RX + side * off} ${RY} S${RX + side * (70 + k * 40)} ${RY + 360}, ${RX + side * (60 + k * 50)} 1100`;
  }));
  const seam = [-1, 1].map((side) => `M${RX + side * 150} ${RY + 60} C${RX + side * 170} ${RY + 260}, ${RX + side * 90} ${RY + 420}, ${RX} ${RY + 520}`);
  const seamOn = interpolate(frame, [110, 150], [1, 0], clamp);
  const calm = interpolate(frame, [95, 120], [0, 0.35], clamp);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#000' }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${RX}px ${RY}px` }}>
        <Img src={staticFile('explainer/river.png')} style={{ position: 'absolute', left: 0, top: -8, width: 1920, height: 1097 }} />
        <svg width={1920} height={1080} style={{ position: 'absolute' }}>
          <ellipse cx={RX} cy={RY + 290} rx={120} ry={210} fill="#0b3a3a" opacity={calm} />
          {lines.map((d, i) => (
            <g key={i}>
              <path d={d} pathLength={1} fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={4} strokeDasharray="1 1" strokeDashoffset={draw(20 + i * 6)} />
              <path d={d} pathLength={1} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeDasharray="0.03 0.09" strokeDashoffset={flow + i * 0.02} opacity={frame > 60 + i * 6 ? 0.9 : 0} />
            </g>
          ))}
          {seam.map((d, i) => <path key={i} d={d} pathLength={1} fill="none" stroke="#ffd24a" strokeWidth={7} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={seamOn} />)}
        </svg>
      </AbsoluteFill>
      <Label x={RX - 420} y={RY - 120} text={'FAST\nWATER'} from={70} />
      <Label x={RX + 420} y={RY - 120} text={'FAST\nWATER'} from={76} />
      <Label x={RX} y={RY + 300} text={'CALM\nWATER'} from={100} />
      <Label x={RX + 300} y={RY + 380} text="THE SEAM" from={140} color="#ffd24a" />
      <Caption text={frame < 100 ? 'The rock splits the current…' : frame < 140 ? '…and leaves calm water behind it.' : 'Fish wait on the seam.'} />
    </AbsoluteFill>
  );
}

// Cảnh B. Khối nước cắt ngang, mặt trên lõm và có vân xoáy.
const SIZE = 4;
const DEPTH = 2.4;

const sideMat = () => new ShaderMaterial({
  uniforms: {},
  vertexShader: 'varying float vy; void main(){ vy = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `varying float vy; void main(){ float t = clamp((vy + ${(DEPTH / 2).toFixed(2)}) / ${DEPTH.toFixed(2)}, 0.0, 1.0);
    vec3 deep = vec3(0.02,0.08,0.22); vec3 mid = vec3(0.05,0.30,0.55); vec3 top = vec3(0.35,0.75,0.88);
    vec3 c = mix(deep, mid, smoothstep(0.0,0.75,t)); c = mix(c, top, smoothstep(0.82,1.0,t));
    gl_FragColor = vec4(c,1.0); }`,
});

function Surface({ t }: { t: number }) {
  const { geo, mat } = useMemo(() => {
    const g = new PlaneGeometry(SIZE, SIZE, 160, 160);
    g.rotateX(-Math.PI / 2);
    const m = new ShaderMaterial({
      uniforms: { uT: { value: 0 }, uDip: { value: 0 } },
      side: DoubleSide,
      vertexShader: `uniform float uDip; varying vec2 vP; void main(){ vec3 p = position; float r = length(p.xz);
        p.y -= uDip * exp(-r*r*0.9); vP = p.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.0); }`,
      fragmentShader: `uniform float uT; uniform float uDip; varying vec2 vP; void main(){ float r = length(vP); float a = atan(vP.y, vP.x);
        float sw = sin(a*3.0 + r*5.0 - uT*2.5); float ring = smoothstep(0.55,1.0,sw) * exp(-r*0.55);
        vec3 c = mix(vec3(0.33,0.72,0.86), vec3(0.10,0.42,0.66), exp(-r*r*0.9) * min(uDip*3.0,1.0));
        c += ring * 0.45; gl_FragColor = vec4(c,1.0); }`,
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
  camera.position.set(Math.sin(a) * 8.2, 4.6, Math.cos(a) * 8.2);
  camera.lookAt(0, -0.1, 0);
  camera.updateProjectionMatrix();
  return null;
}

function Cube() {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  // Bỏ nắp trên của hộp (nhóm py) để thấy mặt nước lõm bên trong.
  const side = useMemo(() => { const m = sideMat(); const none = new MeshBasicMaterial({ visible: false }); return [m, m, none, m, m, m]; }, []);
  const grow = spring({ frame, fps, config: { damping: 15, stiffness: 90 } });
  const bg = new Color('#0e2233');
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 40%, #173a52, #07121c 75%)' }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 38, position: [5, 4.6, 6] }} gl={{ antialias: true, alpha: true }}>
        <Rig t={t} />
        <group scale={[grow, grow, grow]}>
          <mesh material={side}><boxGeometry args={[SIZE, DEPTH, SIZE]} /></mesh>
          <Surface t={t} />
          <Arrow t={t} />
        </group>
        <fog attach="fog" args={[bg, 30, 60]} />
      </ThreeCanvas>
      <Label x={960} y={130} text="COLD-CORE EDDY" from={20} color="#ffb547" size={52} />
      <Label x={1430} y={430} text={'surface sits\n10–20 cm lower\n(exaggerated)'} from={95} size={28} />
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
