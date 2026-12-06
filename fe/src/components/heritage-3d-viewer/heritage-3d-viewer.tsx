import React, { Suspense, useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF, useProgress, Html, Center, Stage } from '@react-three/drei';
import * as THREE from 'three';
import { useTranslation } from 'react-i18next';
import styles from './heritage-3d-viewer.module.css';
import { HERITAGE_IMAGE_PATH } from '../../constants/imageRegistry';
import { ErrorBoundary } from '../common/ErrorBoundary';

interface Heritage3DViewerProps {
  modelUrl?: string;
  thumbnailUrl?: string;
  altText?: string;
  autoRotate?: boolean;
}

function checkWebGLSupport(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

function DreiLoadingProgress() {
  const { progress } = useProgress();
  const { t } = useTranslation();
  const ratio = Math.min(100, Math.max(0, progress)) / 100;

  return (
    <Html center>
      <div className={styles.loadingOverlay}>
        <div className={styles.loadingBarContainer}>
          <div
            className={styles.loadingBarFill}
            style={{ transform: `scaleX(${ratio})` }}
          />
        </div>
        <span className={styles.loadingText}>
          {t('viewer3d.loading')}: {Math.round(progress)}%
        </span>
      </div>
    </Html>
  );
}

function disposeSceneHierarchy(obj: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      if (mesh.geometry) {
        geometries.add(mesh.geometry);
      }
      if (mesh.material) {
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const mat of mats) {
          materials.add(mat);
          const matRecord = mat as unknown as Record<string, unknown>;
          for (const key of Object.keys(matRecord)) {
            const prop = matRecord[key];
            if (prop && typeof prop === 'object' && 'isTexture' in prop && (prop as THREE.Texture).isTexture) {
              textures.add(prop as THREE.Texture);
            }
          }
        }
      }
    }
  });

  textures.forEach((tex) => tex.dispose());
  materials.forEach((mat) => mat.dispose());
  geometries.forEach((geom) => geom.dispose());
}

function useThreeModelOptimizer(scene: THREE.Group, url: string, isMobile: boolean) {
  useEffect(() => {
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = !isMobile;
        mesh.receiveShadow = true;

        if (mesh.material) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const mat of mats) {
            const matRecord = mat as unknown as Record<string, unknown>;
            for (const key of Object.keys(matRecord)) {
              const prop = matRecord[key];
              if (prop && typeof prop === 'object' && 'isTexture' in prop && (prop as THREE.Texture).isTexture) {
                const tex = prop as THREE.Texture;
                tex.generateMipmaps = true;
                tex.minFilter = THREE.LinearMipmapLinearFilter;
                tex.magFilter = THREE.LinearFilter;
                tex.anisotropy = isMobile ? 2 : 4;
                tex.needsUpdate = true;
              }
            }
          }
        }
      }
    });

    return () => {
      disposeSceneHierarchy(scene);
      useGLTF.clear(url);
    };
  }, [scene, url, isMobile]);
}

function ModelInstance({ url, isMobile }: { url: string; isMobile: boolean }) {
  const { scene } = useGLTF(url);
  useThreeModelOptimizer(scene, url, isMobile);
  return <primitive object={scene} />;
}

export const Heritage3DViewer: React.FC<Heritage3DViewerProps> = ({
  modelUrl,
  thumbnailUrl,
  altText = 'Tác phẩm di sản thủ công mỹ nghệ',
  autoRotate = true,
}) => {
  const { t } = useTranslation();
  const hasWebGL = useMemo(() => checkWebGLSupport(), []);
  const isMobile = useMemo(
    () => typeof window !== 'undefined' && window.innerWidth < 768,
    []
  );

  const renderFallback = (notice: string) => (
    <div className={styles.fallbackContainer}>
      <div className={styles.fallbackImageWrapper}>
        <img
          src={thumbnailUrl || HERITAGE_IMAGE_PATH.LUC_BINH_BAT_TRANG}
          alt={altText}
          className={styles.fallbackImage}
          onError={(e) => {
            e.currentTarget.src =
              'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" fill="%23F5EFE6"><rect width="300" height="200"/><text x="50%" y="50%" fill="%235C5346" font-family="sans-serif" font-size="13" text-anchor="middle">Ảnh tư liệu 2.5D Hiện vật</text></svg>';
          }}
        />
        <span className={styles.fallbackBadge}>{t('viewer3d.fallbackBadge')}</span>
      </div>
      <p className={styles.fallbackNotice}>{notice}</p>
    </div>
  );

  if (!hasWebGL || !modelUrl) {
    return renderFallback(
      !hasWebGL ? t('viewer3d.webglUnsupported') : t('viewer3d.staticFallback')
    );
  }

  return (
    <ErrorBoundary fallback={renderFallback(t('viewer3d.errorFallback'))}>
      <div className={styles.container}>
        <div className={styles.canvasWrapper} role="region" tabIndex={0} aria-label={altText}>
          <Canvas
            shadows={!isMobile}
            dpr={isMobile ? [1, 1.5] : [1, 2]}
            frameloop="demand"
            camera={{ position: [0, 1.5, 4], fov: 45 }}
            gl={{
              preserveDrawingBuffer: false,
              powerPreference: 'high-performance',
              antialias: !isMobile,
            }}
            onCreated={({ gl }) => {
              gl.toneMapping = THREE.ACESFilmicToneMapping;
              gl.toneMappingExposure = 1.2;
            }}
          >
            <ambientLight intensity={0.7} />
            <directionalLight
              position={[5, 8, 5]}
              intensity={1.2}
              castShadow={!isMobile}
              shadow-mapSize-width={isMobile ? 512 : 1024}
              shadow-mapSize-height={isMobile ? 512 : 1024}
            />
            <directionalLight position={[-5, -2, -5]} intensity={0.4} />

            <Suspense fallback={<DreiLoadingProgress />}>
              <Stage
                environment="city"
                intensity={0.6}
                adjustCamera={false}
                shadows={isMobile ? false : { type: 'contact', opacity: 0.4, blur: 2 }}
              >
                <Center>
                  <ModelInstance url={modelUrl} isMobile={isMobile} />
                </Center>
              </Stage>
            </Suspense>

            <OrbitControls
              enablePan={false}
              enableZoom={true}
              minDistance={1.2}
              maxDistance={8}
              minPolarAngle={Math.PI / 6}
              maxPolarAngle={Math.PI / 1.85}
              autoRotate={autoRotate}
              autoRotateSpeed={1.5}
              dampingFactor={0.05}
              makeDefault
            />
          </Canvas>
        </div>

        <div className={styles.controlsHint}>{t('viewer3d.controlsHint')}</div>
      </div>
    </ErrorBoundary>
  );
};

export default Heritage3DViewer;
