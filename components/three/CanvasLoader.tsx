"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * CanvasLoader — pure R3F mesh spinner for inside <Canvas> <Suspense>.
 * Uses NO drei helpers (Html, useProgress) to avoid the React
 * "Cannot update a component while rendering a different component" error.
 * See: https://github.com/facebook/react/issues/18178
 */
export function CanvasLoader() {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 3;
    }
  });

  return (
    <mesh ref={ringRef} position={[0, 0, 0]}>
      <torusGeometry args={[0.4, 0.06, 16, 40, Math.PI * 1.5]} />
      <meshBasicMaterial color="#FFFFFF" transparent opacity={0.7} />
    </mesh>
  );
}
