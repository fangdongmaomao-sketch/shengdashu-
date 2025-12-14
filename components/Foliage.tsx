import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../store';
import { getConePoint, getRandomSpherePoint, Colors } from '../utils/math';
import { easing } from 'maath';

const vertexShader = `
  uniform float uTime;
  uniform float uProgress; // 0 = Scattered, 1 = Tree
  uniform float uPixelRatio;

  attribute vec3 aScatterPos;
  attribute vec3 aTreePos;
  attribute float aSize;
  attribute float aSpeed;
  attribute float aOffset;

  varying vec3 vColor;
  varying float vAlpha;

  // Gold color
  const vec3 colorGold = vec3(1.0, 0.84, 0.0);
  // Emerald color
  const vec3 colorEmerald = vec3(0.0, 0.4, 0.2);

  void main() {
    // Cubic bezier blending for smoother motion
    // Mixing positions
    vec3 pos = mix(aScatterPos, aTreePos, uProgress);

    // Add some "breathing" / floating noise
    float breathe = sin(uTime * aSpeed + aOffset) * 0.1;
    pos.y += breathe;
    pos.x += cos(uTime * aSpeed * 0.5) * 0.05;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Size attenuation
    gl_PointSize = aSize * uPixelRatio * (20.0 / -mvPosition.z);

    // Color logic: Shift towards gold as it forms the tree, or shimmer
    float shimmer = sin(uTime * 5.0 + aOffset) * 0.5 + 0.5;
    
    // Mix based on depth or randomness for that "expensive" look
    float colorMix = step(0.9, shimmer); // Occasional gold sparkles
    vColor = mix(colorEmerald, colorGold, colorMix * 0.5); // Mostly emerald
    
    // Make edges glow
    vAlpha = 1.0;
  }
`;

const fragmentShader = `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Circular particle
    vec2 center = gl_PointCoord - 0.5;
    float dist = length(center);
    if (dist > 0.5) discard;

    // Soft edge bloom
    float strength = 1.0 - (dist * 2.0);
    strength = pow(strength, 1.5);

    gl_FragColor = vec4(vColor, vAlpha * strength);
  }
`;

const Foliage: React.FC = () => {
  const mode = useStore((state) => state.mode);
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  
  const COUNT = 8000;
  const TREE_HEIGHT = 12;
  const TREE_RADIUS = 4.5;
  const SCATTER_RADIUS = 15;

  const { positions, scatterPositions, treePositions, sizes, speeds, offsets } = useMemo(() => {
    const pos = new Float32Array(COUNT * 3);
    const scatter = new Float32Array(COUNT * 3);
    const tree = new Float32Array(COUNT * 3);
    const sz = new Float32Array(COUNT);
    const sp = new Float32Array(COUNT);
    const off = new Float32Array(COUNT);

    for (let i = 0; i < COUNT; i++) {
      // Tree Shape
      const tPos = getConePoint(TREE_HEIGHT, TREE_RADIUS);
      tree[i * 3] = tPos.x;
      tree[i * 3 + 1] = tPos.y;
      tree[i * 3 + 2] = tPos.z;

      // Scatter Shape
      const sPos = getRandomSpherePoint(SCATTER_RADIUS);
      scatter[i * 3] = sPos.x;
      scatter[i * 3 + 1] = sPos.y;
      scatter[i * 3 + 2] = sPos.z;

      // Initial buffer (start at scattered)
      pos[i * 3] = sPos.x;
      pos[i * 3 + 1] = sPos.y;
      pos[i * 3 + 2] = sPos.z;

      sz[i] = Math.random() * 2 + 1.5; // Base size
      sp[i] = Math.random() * 1 + 0.5;
      off[i] = Math.random() * 100;
    }

    return {
      positions: pos,
      scatterPositions: scatter,
      treePositions: tree,
      sizes: sz,
      speeds: sp,
      offsets: off
    };
  }, []);

  useFrame((state, delta) => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      const targetProgress = mode === 'TREE_SHAPE' ? 1 : 0;
      
      // Smooth interpolation of the progress uniform
      easing.damp(
        shaderRef.current.uniforms.uProgress, 
        'value', 
        targetProgress, 
        1.5, // Smooth time
        delta
      );
    }
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position" // Required by three, though we override in shader
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aScatterPos"
          count={scatterPositions.length / 3}
          array={scatterPositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aTreePos"
          count={treePositions.length / 3}
          array={treePositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aSize"
          count={sizes.length}
          array={sizes}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aSpeed"
          count={speeds.length}
          array={speeds}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aOffset"
          count={offsets.length}
          array={offsets}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={shaderRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{
          uTime: { value: 0 },
          uProgress: { value: 0 },
          uPixelRatio: { value: window.devicePixelRatio }
        }}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

export default Foliage;