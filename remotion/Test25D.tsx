import { useEffect, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { MathUtils, Texture, TextureLoader } from 'three';

// Bài đo đường C: ảnh phẳng + bản đồ độ sâu -> lưới dịch chuyển, máy trượt ngang lấy thị sai.
const SEG = 320; // số ô chia lưới: càng cao viền càng mịn, càng nặng

function Plane({ map, depth }: { map: Texture; depth: Texture }) {
  return (
    <mesh>
      <planeGeometry args={[10, 6.3, SEG, Math.round(SEG * 0.63)]} />
      <meshStandardMaterial map={map} displacementMap={depth} displacementScale={0.8} displacementBias={-0.55} />
    </mesh>
  );
}

function Rig({ x }: { x: number }) {
  const camera = useThree((s) => s.camera);
  camera.position.set(x, 0, 4.2);
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();
  return null;
}

function Scene() {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const [handle] = useState(() => delayRender('tải ảnh'));
  const [tex, setTex] = useState<[Texture, Texture] | null>(null);

  useEffect(() => {
    const loader = new TextureLoader();
    Promise.all([loader.loadAsync(staticFile('test25d/src.jpg')), loader.loadAsync(staticFile('test25d/depth.png'))])
      .then((t) => {
        setTex(t as [Texture, Texture]);
        continueRender(handle);
      });
  }, [handle]);

  const x = MathUtils.lerp(-0.22, 0.22, MathUtils.smoothstep(frame / durationInFrames, 0, 1));
  return (
    <>
      <color attach="background" args={['#000']} />
      <ambientLight intensity={3} />
      <Rig x={x} />
      {tex && <Plane map={tex[0]} depth={tex[1]} />}
    </>
  );
}

export function Test25D() {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 0, 4.2], fov: 50 }} gl={{ antialias: true }}>
        <Scene />
      </ThreeCanvas>
    </AbsoluteFill>
  );
}

export const TEST_25D = { fps: 30, width: 1920, height: 1080, durationInFrames: 180 };
