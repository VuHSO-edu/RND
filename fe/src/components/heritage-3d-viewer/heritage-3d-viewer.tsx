import React, { Suspense, useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF, useProgress, Html, Center, Stage } from '@react-three/drei';
import * as THREE from 'three';
import styles from './heritage-3d-viewer.module.css';
import { HERITAGE_IMAGE_PATH } from '../../constants/imageRegistry';

interface Heritage3DViewerProps {
  modelUrl?: string;
  thumbnailUrl?: string;
  altText?: string;
  autoRotate?: boolean;
}

/**
 * Kiểm tra xem trình duyệt và thiết bị có hỗ trợ WebGL hay không
 */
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

/**
 * Thanh tiến trình tải mô hình 3D thực tế
 */
function DreiLoadingProgress() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className={styles.loadingOverlay}>
        <div className={styles.loadingBarContainer}>
          <div
            className={styles.loadingBarFill}
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
        <span className={styles.loadingText}>
          Đang tải hiện vật 3D: {Math.round(progress)}%
        </span>
      </div>
    </Html>
  );
}

/**
 * Thu dọn triệt để và an toàn toàn bộ tài nguyên Three.js (Geometries, Materials, Textures)
 * Sử dụng Set để tránh gọi dispose nhiều lần trên cùng một tài nguyên dùng chung,
 * triệt tiêu nguy cơ rò rỉ bộ nhớ VRAM khi chuyển trang hoặc đóng modal.
 */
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

  // Giải phóng toàn bộ textures trên GPU
  textures.forEach((tex) => tex.dispose());
  // Giải phóng toàn bộ materials
  materials.forEach((mat) => mat.dispose());
  // Giải phóng toàn bộ vertex geometries
  geometries.forEach((geom) => geom.dispose());
}

/**
 * Custom Hook tối ưu hiệu năng render & tự động dọn dẹp bộ nhớ đệm GPU khi unmount
 */
function useThreeModelOptimizer(scene: THREE.Group, url: string, isMobile: boolean) {
  useEffect(() => {
    // 1. Tối ưu mesh properties và texture mipmaps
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

    // 2. Hook dọn dẹp khi unmount hoặc khi url thay đổi
    return () => {
      disposeSceneHierarchy(scene);
      useGLTF.clear(url);
    };
  }, [scene, url, isMobile]);
}

/**
 * ModelInstance - Wrapper tải GLB với cơ chế giải phóng bộ nhớ tự động
 */
function ModelInstance({ url, isMobile }: { url: string; isMobile: boolean }) {
  const { scene } = useGLTF(url);
  useThreeModelOptimizer(scene, url, isMobile);
  return <primitive object={scene} />;
}

/**
 * Component chính Heritage3DViewer - Đã tinh giản, loại bỏ state/timer thừa, bảo vệ VRAM
 */
export const Heritage3DViewer: React.FC<Heritage3DViewerProps> = ({
  modelUrl,
  thumbnailUrl,
  altText = 'Tác phẩm di sản thủ công mỹ nghệ',
  autoRotate = true,
}) => {
  // Kiểm tra hỗ trợ WebGL một lần duy nhất qua useMemo, không tạo state thừa
  const hasWebGL = useMemo(() => checkWebGLSupport(), []);

  // Xác định môi trường di động một lần theo chiều rộng màn hình
  const isMobile = useMemo(
    () => typeof window !== 'undefined' && window.innerWidth < 768,
    []
  );

  // Fallback ảnh tĩnh 2.5D nếu không có modelUrl hoặc trình duyệt không hỗ trợ WebGL
  if (!hasWebGL || !modelUrl) {
    return (
      <div className={styles.fallbackContainer}>
        <div className={styles.fallbackImageWrapper}>
          <img
            src={thumbnailUrl || HERITAGE_IMAGE_PATH.LUC_BINH_BAT_TRANG}
            alt={altText}
            className={styles.fallbackImage}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src =
                'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" fill="%23e5e7eb"><rect width="300" height="200"/><text x="50%" y="50%" fill="%236b7280" font-family="sans-serif" font-size="13" text-anchor="middle">Ảnh tư liệu 2.5D Hiện vật</text></svg>';
            }}
          />
          <span className={styles.fallbackBadge}>Ảnh 2.5D Hiện vật</span>
        </div>
        <p className={styles.fallbackNotice}>
          {!hasWebGL
            ? 'Trình duyệt không hỗ trợ WebGL. Hiển thị chế độ xem ảnh 2.5D tĩnh.'
            : 'Đang hiển thị bản sao ảnh tĩnh chất lượng cao của tác phẩm di sản.'}
        </p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.canvasWrapper}>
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
            autoRotate={autoRotate}
            autoRotateSpeed={1.5}
            dampingFactor={0.05}
            makeDefault
          />
        </Canvas>
      </div>

      <div className={styles.controlsHint}>
        Dùng chuột hoặc chạm tay để xoay 360° tác phẩm
      </div>
    </div>
  );
};

export default Heritage3DViewer;
