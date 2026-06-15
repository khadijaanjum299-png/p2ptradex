import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Floating Cube Component
function FloatingCube({ position, color, speed, scale }) {
  const meshRef = useRef();
  const initialY = position[1];

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += speed * 0.01;
      meshRef.current.rotation.y += speed * 0.015;
      meshRef.current.position.y = initialY + Math.sin(state.clock.elapsedTime * speed) * 0.5;
    }
  });

  return (
    <mesh ref={meshRef} position={position} scale={scale}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial 
        color={color} 
        transparent 
        opacity={0.6}
        emissive={color}
        emissiveIntensity={0.3}
        roughness={0.1}
        metalness={0.8}
      />
      <lineSegments>
        <edgesGeometry args={[new THREE.BoxGeometry(1, 1, 1)]} />
        <lineBasicMaterial color={color} linewidth={2} />
      </lineSegments>
    </mesh>
  );
}

// Floating Token (Cylinder with glow)
function FloatingToken({ position, color }) {
  const meshRef = useRef();

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.02;
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 1.5) * 0.3;
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <cylinderGeometry args={[0.3, 0.3, 0.1, 32]} />
      <meshStandardMaterial 
        color={color} 
        emissive={color}
        emissiveIntensity={0.5}
        metalness={0.9}
        roughness={0.1}
        transparent
        opacity={0.8}
      />
    </mesh>
  );
}

// Grid Floor
function GridFloor() {
  const gridRef = useRef();

  useFrame((state) => {
    if (gridRef.current) {
      gridRef.current.position.z = (state.clock.elapsedTime * 0.5) % 2;
    }
  });

  return (
    <group ref={gridRef}>
      <gridHelper args={[50, 50, '#00f0ff', '#1a1a2e']} position={[0, -3, 0]} />
      <gridHelper args={[50, 50, '#ff00ff', '#1a1a2e']} position={[0, -3, -2]} />
    </group>
  );
}

// Particle Field
function ParticleField() {
  const particlesRef = useRef();
  const count = 200;

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 30;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 30;
    }
    return pos;
  }, []);

  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y = state.clock.elapsedTime * 0.02;
    }
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.05} color="#00f0ff" transparent opacity={0.6} />
    </points>
  );
}

// Main Scene
function Scene() {
  const cubes = useMemo(() => [
    { position: [-4, 2, -2], color: '#00f0ff', speed: 1, scale: 0.8 },
    { position: [3, -1, -3], color: '#ff00ff', speed: 0.8, scale: 1.2 },
    { position: [-2, -2, -4], color: '#00ff88', speed: 1.2, scale: 0.6 },
    { position: [5, 1, -1], color: '#ff6600', speed: 0.9, scale: 1 },
    { position: [0, 3, -5], color: '#f0ff00', speed: 1.5, scale: 0.7 },
    { position: [-5, 0, -3], color: '#ff0066', speed: 0.7, scale: 1.1 },
    { position: [2, 2, -6], color: '#00ccff', speed: 1.1, scale: 0.9 },
    { position: [-3, -1, -2], color: '#ff33cc', speed: 0.6, scale: 1.3 },
  ], []);

  const tokens = useMemo(() => [
    { position: [-1, 1, -3], color: '#ffd700' },
    { position: [4, -2, -4], color: '#c0c0c0' },
    { position: [-4, -1, -2], color: '#ff6b6b' },
    { position: [1, 0, -5], color: '#4ecdc4' },
  ], []);

  return (
    <>
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#00f0ff" />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#ff00ff" />
      <spotLight position={[0, 10, 0]} angle={0.3} penumbra={1} intensity={1} />

      {cubes.map((cube, i) => (
        <FloatingCube key={i} {...cube} />
      ))}

      {tokens.map((token, i) => (
        <FloatingToken key={i} {...token} />
      ))}

      <GridFloor />
      <ParticleField />
    </>
  );
}

export default function BlockchainBackground() {
  return (
    <div className="three-canvas-container">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 60 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}
