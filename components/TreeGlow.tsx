import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../store';
import { Colors } from '../utils/math';
import { easing } from 'maath';

const vertexShader = `
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec3 vPos;

  void main() {
    vPos = position;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uOpacity;

  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec3 vPos;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    
    // Fresnel effect for edge glow (view dependent)
    float fresnel = pow(1.0 - abs(dot(viewDir, normal)), 3.0);
    
    // Pulse effect
    float pulse = 0.6 + 0.4 * sin(uTime * 1.5);
    
    // Combine
    float alpha = fresnel * pulse * uOpacity * 0.3; // Low base opacity for subtlety
    
    // Add a bit of core glow (inverse fresnel) very weak
    float core = pow(abs(dot(viewDir, normal)), 4.0) * 0.05;
    
    vec3 finalColor = uColor + vec3(0.2); // Lift color slightly to be brighter gold

    gl_FragColor = vec4(finalColor, (alpha + core) * uOpacity);
  }
`;

const TreeGlow: React.FC = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  const mode = useStore((state) => state.mode);

  useFrame((state, delta) => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      
      // Target opacity based on mode: Only visible in TREE_SHAPE
      const targetOpacity = mode === 'TREE_SHAPE' ? 1.0 : 0.0;
      
      easing.damp(
        shaderRef.current.uniforms.uOpacity, 
        'value', 
        targetOpacity, 
        1.5, // Transition duration
        delta
      );
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      {/* Cone matching the tree dimensions roughly: Radius 4.5 -> 5.5, Height 12 -> 14 */}
      <coneGeometry args={[5.5, 14, 64, 1, true]} /> 
      <shaderMaterial
        ref={shaderRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{
          uColor: { value: Colors.gold }, // Using the gold color from utils
          uTime: { value: 0 },
          uOpacity: { value: 0 }
        }}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
};

export default TreeGlow;