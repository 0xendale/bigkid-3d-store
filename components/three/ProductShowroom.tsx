"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import {
  OrbitControls,
  Environment,
  useGLTF,
  PresentationControls,
  ContactShadows,
} from "@react-three/drei";
import {
  useEffect,
  useState,
  useCallback,
  useMemo,
  useRef,
  Component,
  type ReactNode,
  type ErrorInfo,
} from "react";
import * as THREE from "three";
import { ColorPicker } from "./ColorPicker";

// ───────────────────────────────────────────────────────────
// Types
// ───────────────────────────────────────────────────────────

/** Valid product category slugs matching the backend schema. */
export type ProductCategory = "small_joys" | "peaceful_corner" | "speed_passion";

interface ProductModelProps {
  /** URL path to the .glb model file */
  modelUrl: string;
  /** Hex color string to apply to the model */
  color: string;
  /** Whether to auto-rotate at 0.2 RPM */
  autoRotate: boolean;
}

export interface ProductShowroomProps {
  /** URL path to the .glb model file */
  modelUrl: string;
  /** Initial hex color for the model */
  initialColor?: string;
  /** Product category — determines lighting mood */
  category?: ProductCategory;
  /** Whether to show the color picker overlay */
  showColorPicker?: boolean;
  /** Product-specific colors — if provided, overrides the default palette */
  availableColors?: string[];
  /** CSS class for the outer container */
  className?: string;
}

// ───────────────────────────────────────────────────────────
// Expanded color palette — spec §6.3
// ───────────────────────────────────────────────────────────

export interface ColorOption {
  name: string;
  hex: string;
}

export const AVAILABLE_COLORS: ColorOption[] = [
  { name: "Brand Orange", hex: "#FF6B35" },
  { name: "Red", hex: "#EF4444" },
  { name: "Blue", hex: "#3B82F6" },
  { name: "Green", hex: "#10B981" },
  { name: "Amber", hex: "#F59E0B" },
  { name: "Purple", hex: "#8B5CF6" },
  { name: "Pink", hex: "#EC4899" },
  { name: "Black", hex: "#0F172A" },
  { name: "White", hex: "#FFFFFF" },
  { name: "Gray", hex: "#9CA3AF" },
];

// ───────────────────────────────────────────────────────────
// R3F Error Boundary — catches Three.js asset loading errors
// and renders a fallback placeholder instead of crashing
// ───────────────────────────────────────────────────────────

interface SceneErrorBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

interface SceneErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<SceneErrorBoundaryProps, SceneErrorBoundaryState> {
  constructor(props: SceneErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.warn(
      "[ProductShowroom] Asset loading failed, rendering fallback:",
      error.message,
      errorInfo.componentStack
    );
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

// ───────────────────────────────────────────────────────────
// GradientBackground: Deep Ocean gradient as a scene backdrop
// ───────────────────────────────────────────────────────────

function GradientBackground() {
  const meshRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    if (!meshRef.current) return;
    const material = meshRef.current.material as THREE.ShaderMaterial;
    material.depthWrite = false;
  }, []);

  return (
    <mesh ref={meshRef} position={[0, 0, -10]} scale={[50, 50, 1]}>
      <planeGeometry />
      <shaderMaterial
        depthWrite={false}
        uniforms={{
          colorTop: { value: new THREE.Color("#1E3A5F") },
          colorBottom: { value: new THREE.Color("#0A1F44") },
        }}
        vertexShader={`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          uniform vec3 colorTop;
          uniform vec3 colorBottom;
          varying vec2 vUv;
          void main() {
            gl_FragColor = vec4(mix(colorBottom, colorTop, vUv.y), 1.0);
          }
        `}
      />
    </mesh>
  );
}

// ───────────────────────────────────────────────────────────
// PlaceholderModel: shown when the .glb file is missing
// A stylized floating cube with the brand color
// ───────────────────────────────────────────────────────────

function PlaceholderModel({ color }: { color: string }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.3;
      groupRef.current.rotation.x = Math.sin(Date.now() * 0.001) * 0.1;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.3, 0]}>
      {/* Main shape */}
      <mesh castShadow>
        <dodecahedronGeometry args={[0.8, 0]} />
        <meshStandardMaterial
          color={color}
          roughness={0.3}
          metalness={0.6}
        />
      </mesh>
      {/* Wireframe overlay for style */}
      <mesh>
        <dodecahedronGeometry args={[0.82, 0]} />
        <meshBasicMaterial color="#FFFFFF" wireframe opacity={0.15} transparent />
      </mesh>
    </group>
  );
}

// ───────────────────────────────────────────────────────────
// ProductModel: loads .glb, applies color, and auto-rotates
// ───────────────────────────────────────────────────────────

function ProductModel({ modelUrl, color, autoRotate }: ProductModelProps) {
  const { scene } = useGLTF(modelUrl);
  const groupRef = useRef<THREE.Group>(null);

  // Auto-fit: compute bounding box once, normalize to ~2 units tall
  const { fitScale, offsetY } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    const targetSize = 2; // fill roughly 2 world units
    const s = maxDim > 0 ? targetSize / maxDim : 1;
    // Center vertically
    const center = box.getCenter(new THREE.Vector3());
    return { fitScale: s, offsetY: -center.y * s };
  }, [scene]);

  // Apply dynamic color to all meshes
  useEffect(() => {
    scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.material = (child.material as THREE.MeshStandardMaterial).clone();
        (child.material as THREE.MeshStandardMaterial).color.set(color);
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }, [color, scene]);

  // Auto-rotate at ~0.2 RPM
  useFrame((_, delta) => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.2;
    }
  });

  return (
    <group ref={groupRef} position={[0, offsetY, 0]}>
      <primitive object={scene} scale={fitScale} />
    </group>
  );
}

// ───────────────────────────────────────────────────────────
// StudioLighting: three-point lighting for premium feel
// ───────────────────────────────────────────────────────────

function StudioLighting() {
  return (
    <>
      {/* Key Light — warm, main illumination */}
      <directionalLight
        position={[5, 5, 5]}
        intensity={1.5}
        color="#FFF5E6"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />

      {/* Fill Light — cool, softens shadows */}
      <directionalLight
        position={[-3, 3, -2]}
        intensity={0.6}
        color="#E0EAFF"
      />

      {/* Rim Light — accent edge highlighting */}
      <directionalLight
        position={[0, 2, -5]}
        intensity={0.8}
        color="#FFD4B8"
      />

      {/* Ambient base — prevents pure black shadows */}
      <ambientLight intensity={0.3} color="#B8C5D9" />
    </>
  );
}

// ───────────────────────────────────────────────────────────
// ProductShowroom: main 3D viewer — spec §6.1
// Uses built-in "studio" environment preset (no external HDRI)
// and error boundary to gracefully handle missing GLB files
// ───────────────────────────────────────────────────────────

export function ProductShowroom({
  modelUrl,
  initialColor = "#FF6B35",
  category = "small_joys",
  showColorPicker = true,
  availableColors,
  className = "",
}: ProductShowroomProps) {
  const [color, setColor] = useState<string>(initialColor);

  const handleColorChange = useCallback((newColor: string) => {
    setColor(newColor);
  }, []);

  // Build the color swatch list: prefer product-specific colors, fall back to defaults
  const colorSwatches: ColorOption[] = useMemo(() => {
    if (availableColors && availableColors.length > 0) {
      return availableColors.map((hex) => {
        const match = AVAILABLE_COLORS.find((c) => c.hex === hex);
        return { name: match?.name || hex, hex };
      });
    }
    return AVAILABLE_COLORS;
  }, [availableColors]);

  // Suppress unused var warning — category reserved for future lighting mood
  void category;

  return (
    <div
      className={`relative h-full w-full overflow-hidden rounded-2xl ${className}`}
      style={{ minHeight: "100vh" }}
    >
      <Canvas
        camera={{ position: [0, 1.5, 5], fov: 45 }}
        shadows
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
      >
        {/* Deep Ocean gradient backdrop */}
          <GradientBackground />

          {/* Built-in "studio" environment preset — no external HDRI files needed */}
          <Environment preset="studio" background={false} />

          {/* Studio three-point lighting */}
          <StudioLighting />

          {/* Error boundary catches GLB 404 → renders placeholder */}
          <SceneErrorBoundary fallback={<PlaceholderModel color={color} />}>
            {/* Interactive model with drag-to-rotate */}
            <PresentationControls
              global
              snap
              speed={2}
              damping={0.5}
              rotation={[0, 0, 0]}
              polar={[-Math.PI / 3, Math.PI / 3]}
              azimuth={[-Math.PI / 1.4, Math.PI / 1.4]}
            >
              <ProductModel
                modelUrl={modelUrl}
                color={color}
                autoRotate
              />
            </PresentationControls>
          </SceneErrorBoundary>

          {/* High-fidelity contact shadows */}
          <ContactShadows
            position={[0, -0.8, 0]}
            opacity={0.5}
            scale={12}
            blur={3}
            far={4}
            resolution={1024}
          />

          {/* Orbit controls for zoom only */}
          <OrbitControls
            enablePan={false}
            enableRotate={false}
            minDistance={2}
            maxDistance={10}
            minPolarAngle={Math.PI / 4}
            maxPolarAngle={Math.PI / 1.5}
          />
      </Canvas>

      {/* Color Picker Overlay — glassmorphism panel */}
      {showColorPicker && (
        <ColorPicker
          colors={colorSwatches}
          activeColor={color}
          onColorChange={handleColorChange}
        />
      )}
    </div>
  );
}
