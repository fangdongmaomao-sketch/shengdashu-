import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, OrbitControls, ContactShadows, Stars } from '@react-three/drei';
import * as THREE from 'three';
import Foliage from './Foliage';
import Ornaments from './Ornaments';
import TreeGlow from './TreeGlow';
import GoldParticles from './GoldParticles';
import { Colors } from '../utils/math';

const Experience: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      // Slow rotation of the entire tree assembly for cinematic feel
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.05;
    }
  });

  return (
    <>
      {/* Lighting: Moody and Cinematic */}
      <ambientLight intensity={0.2} color={Colors.emeraldDark} />
      <spotLight
        position={[10, 20, 10]}
        angle={0.3}
        penumbra={1}
        intensity={200}
        color={Colors.gold}
        castShadow
        shadow-bias={-0.0001}
      />
      <pointLight position={[-10, 5, -10]} intensity={50} color="#204c39" />
      <pointLight position={[0, -5, 5]} intensity={30} color="#d4af37" />

      {/* Environment for reflections */}
      <Environment preset="city" environmentIntensity={0.5} />
      
      {/* Background ambience */}
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

      <group ref={groupRef} position={[0, -2, 0]}>
        {/* The Magical Glow Wrapper */}
        <TreeGlow />
        
        {/* Floating Gold Aura Particles */}
        <GoldParticles />

        {/* The Foliage (The Needles) */}
        <Foliage />

        {/* Heavy Ornaments: Gifts/Boxes - Gold & Red/Deep Green */}
        <Ornaments 
            type="box" 
            count={150} 
            weight={1.0} // Heavy
            color={new THREE.Color('#8B0000')} // Deep Red
            scale={0.4} 
        />
         <Ornaments 
            type="box" 
            count={100} 
            weight={0.9} 
            color={Colors.gold} 
            scale={0.35} 
        />

        {/* Light Ornaments: Balls - Gold & Silver */}
        <Ornaments 
            type="sphere" 
            count={400} 
            weight={0.3} // Light
            color={Colors.gold} 
            scale={0.25} 
        />
        <Ornaments 
            type="sphere" 
            count={200} 
            weight={0.3} 
            color={new THREE.Color('#C0C0C0')} // Silver
            scale={0.15} 
        />

        {/* Tiny glow lights */}
         <Ornaments 
            type="sphere" 
            count={600} 
            weight={0.1} // Very light
            color={new THREE.Color('#fffdd0')} // Cream
            scale={0.08} 
        />
      </group>

      <ContactShadows opacity={0.6} scale={40} blur={2.5} far={10} resolution={256} color="#000000" />
      
      <OrbitControls 
        enablePan={false} 
        minPolarAngle={Math.PI / 4} 
        maxPolarAngle={Math.PI / 1.8}
        minDistance={10}
        maxDistance={25}
        autoRotate={false}
      />
    </>
  );
};

export default Experience;