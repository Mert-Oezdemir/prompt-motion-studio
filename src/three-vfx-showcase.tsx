import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {ContactShadows, Environment, Lightformer, Sparkles} from '@react-three/drei';
import {Bloom, EffectComposer, Vignette} from '@react-three/postprocessing';
import gsap from 'gsap';
import {createNoise2D} from 'simplex-noise';
import * as THREE from 'three';
import {GLTFLoader} from 'three-stdlib';

export type ThreeVfxProps = {
  title: string;
  subtitle: string;
  accentHex: string;
  glbFile?: string;
};

const noise2D = createNoise2D(() => 0.42);
const easeInOut = gsap.parseEase('power2.inOut');

const SceneContent: React.FC<{glbFile?: string; accentHex: string}> = ({glbFile, accentHex}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const {camera, invalidate} = useThree();
  const [loadedScene, setLoadedScene] = useState<THREE.Group | null>(null);
  const [renderHandle] = useState<number | null>(() => (glbFile ? delayRender('Load & Paint GLB') : null));
  const [released, setReleased] = useState(false);

  useEffect(() => {
    if (!glbFile) {
      return;
    }
    const loader = new GLTFLoader();
    const url = glbFile.startsWith('http') || glbFile.startsWith('data:') ? glbFile : staticFile(glbFile);
    loader.load(
      url,
      (gltf) => {
        const root = gltf.scene;
        root.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const m = child as THREE.Mesh;
            m.castShadow = true;
            m.receiveShadow = true;
            if (m.material && (m.material as THREE.MeshStandardMaterial).isMeshStandardMaterial) {
              const sm = m.material as THREE.MeshStandardMaterial;
              sm.envMapIntensity = 1.75;
              sm.roughness = Math.min(0.32, Math.max(0.16, sm.roughness));
              sm.needsUpdate = true;
            }
          }
        });
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const sc = 2.35 / maxDim;
        root.position.set(-center.x * sc, -center.y * sc, -center.z * sc);
        root.scale.setScalar(sc);
        const wrapper = new THREE.Group();
        wrapper.add(root);
        setLoadedScene(wrapper);
      },
      undefined,
      () => {
        if (renderHandle !== null && !released) {
          setReleased(true);
          continueRender(renderHandle);
        }
      },
    );
  }, [glbFile, renderHandle, released]);

  useEffect(() => {
    if (loadedScene && renderHandle !== null && !released) {
      invalidate();
      const timer = setTimeout(() => {
        invalidate();
        setReleased(true);
        continueRender(renderHandle);
      }, 90);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [loadedScene, renderHandle, released, invalidate]);

  const progress = Math.min(1, frame / Math.max(1, durationInFrames - 1));
  const eased = easeInOut(progress);

  const camZ = interpolate(eased, [0, 1], [4.65, 3.75]);
  const camX = Math.sin(progress * Math.PI) * 0.68;
  const camY = 0.32 + noise2D(frame / (fps * 2.5), 0.3) * 0.07;
  camera.position.set(camX, camY, camZ);
  camera.lookAt(0, 0.08, 0);

  useEffect(() => {
    invalidate();
  }, [frame, loadedScene, invalidate]);

  const rotY = -0.45 + eased * 1.35;
  const rotZ = progress * 0.32;
  const rotX = 0.14 + Math.sin(progress * Math.PI * 1.5) * 0.10;
  const floatY = Math.sin((frame / fps) * 2.2) * 0.06;

  const ringMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#ffd480'),
        emissive: new THREE.Color(accentHex),
        emissiveIntensity: 0.65,
        metalness: 0.92,
        roughness: 0.18,
      }),
    [accentHex],
  );

  const floorMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#10192c'),
        metalness: 0.45,
        roughness: 0.42,
      }),
    [],
  );

  return (
    <>
      <color attach="background" args={['#0b1324']} />
      <fog attach="fog" args={['#0b1324', 7.5, 16]} />

      {/* Wide 360-degree studio softboxes so flat & beveled brass faces gleam at every angle */}
      <Environment frames={1} resolution={128}>
        <group>
          <Lightformer form="rect" intensity={5.5} position={[0, 5, 6]} rotation-x={0.5} scale={[14, 8, 1]} color="#fff5e0" />
          <Lightformer form="rect" intensity={4.8} position={[-7, 3, 4]} rotation-y={Math.PI / 3} scale={[12, 8, 1]} color="#ffd27d" />
          <Lightformer form="rect" intensity={4.2} position={[7, 3, 3]} rotation-y={-Math.PI / 3} scale={[12, 8, 1]} color="#7dd3fc" />
          <Lightformer form="circle" intensity={6.0} position={[0, 6, -6]} rotation-x={Math.PI / 2} scale={8} color="#fde68a" />
          <Lightformer form="rect" intensity={2.5} position={[0, -5, 4]} rotation-x={-Math.PI / 3} scale={[14, 6, 1]} color="#34d399" />
        </group>
      </Environment>

      <ambientLight intensity={1.05} />
      <directionalLight castShadow shadow-mapSize={[1024, 1024]} position={[4, 6, 6]} intensity={2.6} color="#fff4db" />
      <directionalLight position={[-5, 4, -4]} intensity={2.8} color="#60a5fa" />
      <pointLight position={[0, 0.3, -1.8]} intensity={1.6} color="#ffb84d" />
      <pointLight position={[0, 0.5, 3.2]} intensity={2.2} color="#fff1d0" />

      <mesh rotation={[Math.PI / 2.3 + rotX * 0.5, -rotY * 0.7, rotZ]} position={[0, floatY + 0.14, 0]} material={ringMat}>
        <torusGeometry args={[1.46, 0.024, 24, 128]} />
      </mesh>

      <group rotation={[rotX, rotY, rotZ * 0.3]} position={[0, floatY + 0.14, 0]}>
        {loadedScene ? (
          <primitive object={loadedScene} />
        ) : (
          <mesh material={ringMat}>
            <torusKnotGeometry args={[0.82, 0.24, 160, 28]} />
          </mesh>
        )}
      </group>

      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.36, 0]} material={floorMat}>
        <circleGeometry args={[7.5, 64]} />
      </mesh>
      <ContactShadows position={[0, -1.35, 0]} opacity={0.65} scale={6.5} blur={2.2} far={3.0} frames={1} />
      <Sparkles count={22} scale={5.2} size={1.3} speed={0.28} opacity={0.35} color="#fde68a" />

      <EffectComposer multisampling={0}>
        <Bloom intensity={0.24} luminanceThreshold={0.78} luminanceSmoothing={0.28} mipmapBlur />
        <Vignette eskil={false} offset={0.18} darkness={0.48} />
      </EffectComposer>
    </>
  );
};

export const ThreeVfxShowcase: React.FC<ThreeVfxProps> = ({title, subtitle, accentHex, glbFile}) => {
  const {width, height} = useVideoConfig();
  const frame = useCurrentFrame();
  const introAlpha = Math.min(1, frame / 10);

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle at 50% 44%, #1e2f4d 0%, #0d1629 55%, #070b14 100%)',
      }}
    >
      <ThreeCanvas shadows gl={{preserveDrawingBuffer: true, antialias: true}} width={width} height={height} camera={{position: [0, 0.32, 4.65], fov: 40}}>
        <SceneContent glbFile={glbFile} accentHex={accentHex} />
      </ThreeCanvas>

      <div
        style={{
          position: 'absolute',
          left: 48,
          bottom: 36,
          right: 48,
          opacity: introAlpha,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          fontFamily: 'DejaVu Sans, system-ui, sans-serif',
        }}
      >
        <div
          style={{
            background: 'rgba(8, 13, 23, 0.84)',
            border: `2px solid ${accentHex}`,
            borderRadius: 16,
            padding: '12px 20px',
            maxWidth: '78%',
          }}
        >
          <div style={{color: accentHex, fontSize: 13, fontWeight: 800, letterSpacing: 1.4, marginBottom: 3}}>
            BLENDER 4.5 PROSEDÜREL GLB • THREE.JS + DREI HDRI + BLOOM + GSAP
          </div>
          <div style={{color: '#F8F5EC', fontSize: 26, fontWeight: 800, lineHeight: 1.15}}>{title}</div>
          {subtitle ? <div style={{color: '#CBD5E1', fontSize: 15, marginTop: 4}}>{subtitle}</div> : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};
