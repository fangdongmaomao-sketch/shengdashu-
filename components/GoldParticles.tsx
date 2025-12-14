import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../store';
import { Colors } from '../utils/math';
import { easing } from 'maath';

const vertexShader = `
  uniform float uTime;
  uniform float uHeight;
  uniform float uPixelRatio;
  
  attribute float aSpeed;
  attribute float aOffset;
  attribute float aSize;

  varying float vAlpha;

  void main() {
    vec3 pos = position;
    
    // Upward movement with wrap-around logic
    // We treat 'position.y' as the base offset.
    // The particle moves from 0 to uHeight relative to its start, then wraps.
    // To make them fill the space continuously, we use mod on the total time-based distance.
    
    float totalY = position.y + uTime * aSpeed + aOffset;
    float y = mod(totalY, uHeight);
    
    // Center vertically: 0 to uHeight -> -uHeight/2 to uHeight/2
    pos.y = y - uHeight / 2.0;
    
    // Gentle sway
    pos.x += sin(uTime * 1.5 + aOffset * 0.5) * 0.2;
    pos.z += cos(uTime * 1.0 + aOffset * 0.5) * 0.2;
    
    // Converge slightly as they go up to follow tree shape roughly
    // Normalized height 0 (bottom) to 1 (top)
    float h = y / uHeight;
    float taper = 1.0 - (h * 0.4); // Taper to 60% width at top
    pos.x *= taper;
    pos.z *= taper;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    
    // Size attenuation
    gl_PointSize = aSize * uPixelRatio * (25.0 / -mvPosition.z);
    
    // Fade in/out at bottom/top boundaries to hide the wrap
    float edgeFade = smoothstep(0.0, 0.15, h) * (1.0 - smoothstep(0.85, 1.0, h));
    
    vAlpha = edgeFade;
  }
`;

const fragmentShader = `
  uniform vec3 uColor;
  uniform float uOpacity;
  
  varying float vAlpha;

  void main() {
    // Soft circle
    float r = distance(gl_PointCoord, vec2(0.5));
    if (r > 0.5) discard;
    
    // Radial glow
    float glow = 1.0 - (r * 2.0);
    glow = pow(glow, 1.5);
    
    // Sparkle flicker
    gl_FragColor = vec4(uColor, vAlpha * glow * uOpacity);
  }
`;

const GoldParticles: React.FC = () => {
  const meshRef = useRef<THREE.Points>(null);
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  const mode = useStore((state) => state.mode);

  const COUNT = 300;
  const HEIGHT = 16;
  const RADIUS = 6;

  const { positions, speeds, offsets, sizes } = useMemo(() => {
    const pos = new Float32Array(COUNT * 3);
    const sp = new Float32Array(COUNT);
    const off = new Float32Array(COUNT);
    const sz = new Float32Array(COUNT);

    for (let i = 0; i < COUNT; i++) {
      // Cylinder distribution
      const r = Math.sqrt(Math.random()) * RADIUS;
      const theta = Math.random() * Math.PI * 2;
      
      pos[i * 3] = r * Math.cos(theta);
      pos[i * 3 + 1] = (Math.random() - 0.5) * HEIGHT; // Initial random Y
      pos[i * 3 + 2] = r * Math.sin(theta);

      sp[i] = 1.0 + Math.random() * 1.5; // Speed
      off[i] = Math.random() * HEIGHT;   // Offset for loop
      sz[i] = Math.random() * 3 + 2;     // Size
    }

    return { positions: pos, speeds: sp, offsets: off, sizes: sz };
  }, []);

  useFrame((state, delta) => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      
      // Fade in only during TREE_SHAPE
      const targetOpacity = mode === 'TREE_SHAPE' ? 0.8 : 0.0;
      easing.damp(
        shaderRef.current.uniforms.uOpacity,
        'value',
        targetOpacity,
        1.0,
        delta
      );
    }
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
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
        <bufferAttribute
          attach="attributes-aSize"
          count={sizes.length}
          array={sizes}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={shaderRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{
          uTime: { value: 0 },
          uHeight: { value: HEIGHT },
          uPixelRatio: { value: window.devicePixelRatio },
          uColor: { value: Colors.goldLight },
          uOpacity: { value: 0 }
        }}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

export default GoldParticles;