import { useEffect, useMemo, useRef, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { AnimationMixer, Group, MathUtils } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// Bài đo: một cảnh S1 theo quy định ở docs/research/youtube-ai/10-quy-dinh-hinh-anh.md.
// Hành lang tối, một nhân vật đi tới, đèn nhấp nháy, máy đẩy vào. 8 giây.
// Mọi chuyển động lái bằng useCurrentFrame(); không dùng useFrame().

const WALL = '#2a2622';
const FLOOR = '#1b1815';

function Corridor() {
  const panels = useMemo(() => Array.from({ length: 14 }, (_, i) => i), []);
  return (
    <group>
      <mesh position={[0, -1.5, -14]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6, 40]} />
        <meshStandardMaterial color={FLOOR} roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.5, -14]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6, 40]} />
        <meshStandardMaterial color={WALL} roughness={1} />
      </mesh>
      {panels.map((i) => (
        <group key={i} position={[0, 0, -i * 3]}>
          <mesh position={[-3, 0.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
            <planeGeometry args={[3, 4]} />
            <meshStandardMaterial color={WALL} roughness={1} />
          </mesh>
          <mesh position={[3, 0.5, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
            <planeGeometry args={[3, 4]} />
            <meshStandardMaterial color={WALL} roughness={1} />
          </mesh>
          <mesh position={[-2.9, 1.2, 0]}>
            <boxGeometry args={[0.1, 0.6, 0.15]} />
            <meshStandardMaterial color="#8a6a3a" metalness={0.6} roughness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Character({ seconds }: { seconds: number }) {
  const [handle] = useState(() => delayRender('tải nhân vật'));
  const [scene, setScene] = useState<Group | null>(null);
  const mixer = useRef<AnimationMixer | null>(null);

  useEffect(() => {
    const loader = new GLTFLoader();
    loader.load(staticFile('test3d/Soldier.glb'), (gltf) => {
      const walk = gltf.animations.find((clip) => /walk/i.test(clip.name)) ?? gltf.animations[0];
      const m = new AnimationMixer(gltf.scene);
      if (walk) m.clipAction(walk).play();
      mixer.current = m;
      gltf.scene.traverse((node) => {
        node.castShadow = true;
      });
      setScene(gltf.scene);
      continueRender(handle);
    });
  }, [handle]);

  // Đặt thời gian của mixer theo khung hình: cùng một khung luôn ra cùng một tư thế.
  if (mixer.current) mixer.current.setTime(seconds);

  if (!scene) return null;
  return <primitive object={scene} position={[0, -1.5, -6 + seconds * 1.1]} rotation={[0, Math.PI, 0]} />;
}

// Máy quay phải đặt lại mỗi khung: prop camera của ThreeCanvas chỉ là vị trí ban đầu.
function CameraRig({ z }: { z: number }) {
  const camera = useThree((state) => state.camera);
  camera.position.set(0, 0.6, z);
  camera.lookAt(0, 0.2, z - 6);
  camera.updateProjectionMatrix();
  return null;
}

function Scene() {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const seconds = frame / fps;
  const t = frame / durationInFrames;

  // Đèn nhấp nháy: lớp chuyển động thứ hai, theo quy định "mỗi cảnh hai lớp".
  const flicker = 26 + Math.sin(seconds * 17) * 4 + Math.sin(seconds * 41) * 2;
  // Máy đẩy vào, có gia tốc vào ra ở hai đầu.
  const ease = MathUtils.smoothstep(t, 0, 1);
  const camZ = 4 - ease * 3.2;

  return (
    <>
      <color attach="background" args={['#0a0908']} />
      <fog attach="fog" args={['#0a0908', 4, 22]} />
      <ambientLight intensity={0.45} />
      <pointLight position={[0, 2, camZ - 1]} intensity={flicker} distance={18} decay={2} castShadow />
      <spotLight position={[0, 2.2, -10]} angle={0.7} penumbra={0.8} intensity={30} distance={22} />
      <CameraRig z={camZ} />
      <Corridor />
      <Character seconds={seconds} />
    </>
  );
}

export function Test3DScene() {
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const frame = useCurrentFrame();
  const t = frame / durationInFrames;
  const camZ = 4 - MathUtils.smoothstep(t, 0, 1) * 3.2;
  return (
    <AbsoluteFill style={{ backgroundColor: '#0a0908' }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{ position: [0, 0.6, camZ], fov: 55 }}
        gl={{ antialias: true }}
      >
        <Scene />
      </ThreeCanvas>
    </AbsoluteFill>
  );
}

export const TEST_3D = { fps: 30, width: 1920, height: 1080, durationInFrames: 240 };
