import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { ShirtDesignConfig } from '../../types/shirt';

interface Props {
  design: ShirtDesignConfig;
}

const ShirtMesh: React.FC<{ design: ShirtDesignConfig }> = ({ design }) => {
  const waistScale = design.fit === 'Slim' ? 0.88 : design.fit === 'Relaxed' ? 1.06 : 0.96;
  const sleeveLen = design.sleeves === 'Half Sleeve' ? 0.65 : 1.35;
  const sleeveY = design.sleeves === 'Half Sleeve' ? 0.32 : 0.0;

  return (
    <group position={[0, -0.1, 0]}>
      {/* Torso */}
      <mesh position={[0, 0, 0]} scale={[1.05, 1.45, 0.45]}>
        <cylinderGeometry args={[0.62, 0.56 * waistScale, 1.15, 24]} />
        <meshStandardMaterial color={design.color} roughness={0.78} />
      </mesh>
      {/* Collar */}
      <mesh position={[0, 0.92, 0]}>
        <cylinderGeometry args={[0.28, 0.32, 0.18, 20]} />
        <meshStandardMaterial color={design.color} roughness={0.72} />
      </mesh>
      {/* Left Sleeve */}
      <mesh position={[-0.78, sleeveY, 0]} rotation={[0, 0, 0.25]}>
        <cylinderGeometry args={[0.17, 0.14, sleeveLen, 16]} />
        <meshStandardMaterial color={design.color} roughness={0.78} />
      </mesh>
      {/* Right Sleeve */}
      <mesh position={[0.78, sleeveY, 0]} rotation={[0, 0, -0.25]}>
        <cylinderGeometry args={[0.17, 0.14, sleeveLen, 16]} />
        <meshStandardMaterial color={design.color} roughness={0.78} />
      </mesh>
    </group>
  );
};

export const ShirtPreview3D: React.FC<Props> = ({ design }) => {
  return (
    <div className="w-full h-96 bg-slate-100 border border-slate-200 rounded-lg overflow-hidden relative">
      <div className="absolute top-2 left-3 z-10 text-xs bg-white/90 px-2 py-1 rounded border border-slate-200 text-slate-700">
        3D Preview (Drag to rotate)
      </div>
      <Suspense fallback={<div className="h-full flex items-center justify-center text-sm text-slate-600">Loading 3D preview...</div>}>
        <Canvas camera={{ position: [0, 0.2, 3.2], fov: 45 }}>
          <ambientLight intensity={0.8} />
          <directionalLight position={[4, 6, 5]} intensity={1.1} />
          <ShirtMesh design={design} />
          <OrbitControls enablePan={false} minDistance={2.1} maxDistance={4.8} />
        </Canvas>
      </Suspense>
    </div>
  );
};

export default ShirtPreview3D;
