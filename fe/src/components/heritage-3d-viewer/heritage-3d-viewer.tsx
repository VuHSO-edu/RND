import React, { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF, useProgress, Html, Center, Stage } from '@react-three/drei';
import * as THREE from 'three';
import styles from './heritage-3d-viewer.module.css';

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
 * Hiển thị tiến trình tải thực tế từ Drei useProgress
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
 * Hàm giải phóng bộ nhớ đệm Three.js (Textures, Materials, Geometries)
 * Giúp ngăn chặn triệt để hiện tượng rò rỉ bộ nhớ VRAM khi unmount Canvas
 */
function disposeSceneHierarchy(obj: THREE.Object3D) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      if (mesh.geometry) {
        mesh.geometry.dispose();
      }
      if (mesh.material) {
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const mat of materials) {
          // Dispose all texture maps
          const matRecord = mat as unknown as Record<string, unknown>;
          for (const key of Object.keys(matRecord)) {
            const prop = matRecord[key];
            if (prop && typeof prop === 'object' && 'isTexture' in prop && (prop as THREE.Texture).isTexture) {
              (prop as THREE.Texture).dispose();
            }
          }
          mat.dispose();
        }
      }
    }
  });
}

/**
 * Render Model GLB và dọn dẹp triệt để tài nguyên GPU/VRAM khi unmount
 * Tối ưu hóa Texture và Shadow map để duy trì >= 30 FPS trên thiết bị di động
 */
function ModelInstance({ url }: { url: string }) {
  const { scene } = useGLTF(url);

  useEffect(() => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

    // Duyệt qua tất cả mesh và texture để tối ưu hóa bộ nhớ GPU
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = !isMobile; // Tắt castShadow trên mobile để giảm draw calls
        mesh.receiveShadow = true;

        // Tối ưu hóa textures
        if (mesh.material) {
          const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const mat of materials) {
            const matRecord = mat as unknown as Record<string, unknown>;
            for (const key of Object.keys(matRecord)) {
              const prop = matRecord[key];
              if (prop && typeof prop === 'object' && 'isTexture' in prop && (prop as THREE.Texture).isTexture) {
                const tex = prop as THREE.Texture;
                // Kích hoạt Mipmaps và bộ lọc tuyến tính để chống rách hình & tối ưu nén
                tex.generateMipmaps = true;
                tex.minFilter = THREE.LinearMipmapLinearFilter;
                tex.magFilter = THREE.LinearFilter;
                // Anisotropy tối đa 4 (hoặc 2 trên mobile) để tránh tụt FPS
                tex.anisotropy = isMobile ? 2 : 4;
                tex.needsUpdate = true;
              }
            }
          }
        }
      }
    });

    return () => {
      // Dọn dẹp sâu toàn bộ texture, geometry, material của scene khi unmount
      disposeSceneHierarchy(scene);
      // Xóa cache của useGLTF để giải phóng model buffer
      useGLTF.clear(url);
    };
  }, [scene, url]);

  return <primitive object={scene} />;
}

/**
 * Component chính Heritage3DViewer - Thiết kế tinh gọn, sạch state
 */
export const Heritage3DViewer: React.FC<Heritage3DViewerProps> = ({
  modelUrl,
  thumbnailUrl,
  altText = 'Tác phẩm di sản thủ công mỹ nghệ',
  autoRotate = true,
}) => {
  // Chỉ 1 state duy nhất kiểm tra tính tương thích WebGL
  const [hasWebGL] = useState<boolean>(() => checkWebGLSupport());

  // Fallback ảnh tĩnh 2.5D nếu không có modelUrl hoặc không hỗ trợ WebGL
  if (!hasWebGL || !modelUrl) {
    return (
      <div className={styles.fallbackContainer}>
        <div className={styles.fallbackImageWrapper}>
          <img
            src={thumbnailUrl || '/images/vietnam-heritage/ceramic_fallback.webp'}
            alt={altText}
            className={styles.fallbackImage}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src =
                'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" fill="%23e5e7eb"><rect width="300" height="200"/><text x="50%" y="50%" fill="%236b7280" font-family="Tahoma" font-size="13" text-anchor="middle">Ảnh tư liệu 2.5D Hiện vật</text></svg>';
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

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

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
                <ModelInstance url={modelUrl} />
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
