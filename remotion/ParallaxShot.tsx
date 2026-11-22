import { useEffect, useState } from 'react';
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { MathUtils, Texture, TextureLoader } from 'three';

// Cảnh S2: ảnh + bản đồ độ sâu thành lưới dịch chuyển. Giữ máy trong ±0,22 để mép không rách.
export type ParallaxProps = { src: string; depth: string; x?: [number, number]; z?: [number, number] };

function Rig({ x, z }: { x: number; z: number }) {
  const camera = useThree((s) => s.camera);
  camera.position.set(x, 0, z);
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();
  return null;
}

function Scene({ src, depth, x = [0, 0], z = [4.2, 4.2] }: ParallaxProps) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const [handle] = useState(() => delayRender(`tải ${src}`));
  const [tex, setTex] = useState<Texture[] | null>(null);

  useEffect(() => {
    const loader = new TextureLoader();
    Promise.all([loader.loadAsync(staticFile(src)), loader.loadAsync(staticFile(depth))]).then((t) => {
      setTex(t);
      continueRender(handle);
    });
  }, [src, depth, handle]);

  const t = MathUtils.smoothstep(frame / durationInFrames, 0, 1);
  return (
    <>
      <color attach="background" args={['#000']} />
      <ambientLight intensity={3} />
      <Rig x={MathUtils.lerp(x[0], x[1], t)} z={MathUtils.lerp(z[0], z[1], t)} />
      {tex && (
        <mesh>
          <planeGeometry args={[10, 5.72, 320, 183]} />
          <meshStandardMaterial map={tex[0]} displacementMap={tex[1]} displacementScale={0.8} displacementBias={-0.55} />
        </mesh>
      )}
    </>
  );
}

export function ParallaxShot(props: ParallaxProps) {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} camera={{ position: [0, 0, 4.2], fov: 50 }} gl={{ antialias: true }}>
      <Scene {...props} />
    </ThreeCanvas>
  );
}
