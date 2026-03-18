import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import styled from "styled-components";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import type { Group, Sprite, SpriteMaterial, Texture } from "three";
import * as THREE from "three";
import { toAssetUrl } from "../../utils/assetUrl";

const INTRO_DURATION_SECONDS = 2.4;

const desktopQuery = "(min-width: 1024px)";

const useDesktopViewport = () => {
  const [isDesktop, setIsDesktop] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia(desktopQuery).matches;
  });

  useEffect(() => {
    const media = window.matchMedia(desktopQuery);
    const onChange = (event: MediaQueryListEvent) => setIsDesktop(event.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return isDesktop;
};

const LogoMesh = () => {
  const groupRef = useRef<Group>(null);
  const flareCoreRef = useRef<Sprite>(null);
  const flareStreakRef = useRef<Sprite>(null);
  const flareGhostRef = useRef<Sprite>(null);
  const { scene } = useGLTF(toAssetUrl("/assets/models/boiseac-3d-logo.glb"));
  const model = useMemo(() => {
    const cloned = scene.clone();
    cloned.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      const material = child.material;
      if (Array.isArray(material)) return;
      if (!(material instanceof THREE.MeshStandardMaterial || material instanceof THREE.MeshPhysicalMaterial)) {
        return;
      }

      material.envMapIntensity = 1.5;
      material.emissive = new THREE.Color("#4a3520");
      material.emissiveIntensity = 0.22;
      material.needsUpdate = true;
    });
    return cloned;
  }, [scene]);
  const mouseRef = useRef({ x: 0, y: 0 });
  const flareTexture = useMemo<Texture>(() => {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    if (!context) return new THREE.Texture(canvas);

    const center = size / 2;
    const gradient = context.createRadialGradient(center, center, 0, center, center, center);
    gradient.addColorStop(0, "rgba(255, 248, 220, 1)");
    gradient.addColorStop(0.25, "rgba(255, 214, 150, 0.92)");
    gradient.addColorStop(0.6, "rgba(255, 173, 98, 0.35)");
    gradient.addColorStop(1, "rgba(255, 173, 98, 0)");

    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  useEffect(() => {
    return () => flareTexture.dispose();
  }, [flareTexture]);

  useEffect(() => {
    const onMouseMove = (event: MouseEvent) => {
      const x = (event.clientX / window.innerWidth) * 2 - 1;
      const y = (event.clientY / window.innerHeight) * 2 - 1;
      mouseRef.current = { x, y };
    };

    window.addEventListener("mousemove", onMouseMove);
    return () => window.removeEventListener("mousemove", onMouseMove);
  }, []);

  useFrame(({ clock }) => {
    const group = groupRef.current;
    if (!group) return;

    const elapsed = clock.getElapsedTime();
    const linear = Math.min(elapsed / INTRO_DURATION_SECONDS, 1);
    const introProgress = 1 - (1 - linear) ** 3;

    const startPosition = new THREE.Vector3(-8.5, 6.5, -20);
    const endPosition = new THREE.Vector3(0, 0.2, 0);
    const currentPosition = startPosition.lerp(endPosition, introProgress);
    group.position.copy(currentPosition);

    const startScale = 0.14;
    const endScale = 1.35;
    const currentScale = THREE.MathUtils.lerp(startScale, endScale, introProgress);
    group.scale.setScalar(currentScale);

    const baseTiltX = -0.12;
    const baseTurnY = 0.08;
    const targetTiltX = baseTiltX + mouseRef.current.y * -0.08;
    const targetTurnY = baseTurnY + mouseRef.current.x * -0.24;

    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetTiltX, 0.06);
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetTurnY, 0.06);

    const flareLinear = Math.min(Math.max((elapsed - INTRO_DURATION_SECONDS) / 0.8, 0), 1);
    const flareProgress = 1 - (1 - flareLinear) ** 2;

    const flareCore = flareCoreRef.current;
    if (flareCore) {
      const material = flareCore.material as SpriteMaterial;
      material.opacity = 0.62 * flareProgress;
      flareCore.scale.setScalar(0.65 + flareProgress * 0.15);
    }

    const flareStreak = flareStreakRef.current;
    if (flareStreak) {
      const material = flareStreak.material as SpriteMaterial;
      material.opacity = 0.3 * flareProgress;
      flareStreak.scale.set(1.7 + flareProgress * 0.25, 0.2, 1);
    }

    const flareGhost = flareGhostRef.current;
    if (flareGhost) {
      const material = flareGhost.material as SpriteMaterial;
      material.opacity = 0.22 * flareProgress;
      flareGhost.scale.setScalar(0.45 + flareProgress * 0.05);
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={model} />
      <group position={[0.58, 0.34, 0.62]}>
        <sprite ref={flareCoreRef}>
          <spriteMaterial
            map={flareTexture}
            transparent
            opacity={0}
            depthWrite={false}
            depthTest={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
        <sprite ref={flareStreakRef}>
          <spriteMaterial
            map={flareTexture}
            transparent
            opacity={0}
            depthWrite={false}
            depthTest={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
        <sprite ref={flareGhostRef} position={[0.22, -0.1, -0.06]}>
          <spriteMaterial
            map={flareTexture}
            transparent
            opacity={0}
            depthWrite={false}
            depthTest={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      </group>
    </group>
  );
};

useGLTF.preload(toAssetUrl("/assets/models/boiseac-3d-logo.glb"));

type DesktopBackgroundProps = {
  showThreeScene: boolean;
};

export const DesktopBackground = ({ showThreeScene }: DesktopBackgroundProps) => {
  const isDesktop = useDesktopViewport();

  return (
    <Layer aria-hidden="true">
      <FieldImage />
      <Shade />
      {isDesktop && (
        <CanvasWrap $visible={showThreeScene}>
          <Canvas
            camera={{ position: [0, 0, 8], fov: 35 }}
            dpr={[1, 1.6]}
            onCreated={({ gl }) => {
              gl.toneMappingExposure = 1.75;
            }}
          >
            <ambientLight intensity={1.45} />
            <hemisphereLight intensity={1.2} groundColor="#2f241a" color="#fff0da" />
            <directionalLight position={[3, 6, 8]} intensity={3.5} />
            <pointLight position={[-5, -3, 6]} intensity={1.6} />
            <pointLight position={[0.5, 0.4, 2.5]} intensity={2} color="#ffe9b4" />
            <Suspense fallback={null}>
              <LogoMesh />
            </Suspense>
          </Canvas>
        </CanvasWrap>
      )}
    </Layer>
  );
};

const Layer = styled.div`
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
`;

const FieldImage = styled.div`
  position: absolute;
  inset: 0;
  background-image: url("${toAssetUrl("/assets/images/acboise-field.jpg")}");
  background-size: cover;
  background-position: center;
  filter: brightness(1.16) saturate(1.08);
`;

const Shade = styled.div`
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 18% 18%, rgba(15, 23, 42, 0.02), rgba(15, 23, 42, 0.2) 48%, rgba(2, 6, 23, 0.44) 100%),
    linear-gradient(180deg, rgba(2, 6, 23, 0.26) 0%, rgba(2, 6, 23, 0.08) 42%, rgba(2, 6, 23, 0.38) 100%);
`;

const CanvasWrap = styled.div<{ $visible: boolean }>`
  position: absolute;
  inset: 0;
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  transition: opacity 0.7s ease;
`;
