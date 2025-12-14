import React, { useRef, useMemo, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../store';
import { getConePoint, getRandomSpherePoint, Colors } from '../utils/math';
import { easing } from 'maath';

interface OrnamentProps {
  type: 'box' | 'sphere';
  count: number;
  weight: number; // 0.1 (light) to 1.0 (heavy) - affects transition speed
  color: THREE.Color;
  scale: number;
}

const Ornaments: React.FC<OrnamentProps> = ({ type, count, weight, color, scale }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const mode = useStore((state) => state.mode);
  
  // Data prep
  const { treeData, scatterData, randomRotations } = useMemo(() => {
    const tData = [];
    const sData = [];
    const rRot = [];

    const treeHeight = 11; // Slightly smaller than foliage
    const treeRadius = 4.0;
    const scatterRad = 15;

    for (let i = 0; i < count; i++) {
        // Tree positions (closer to surface)
        const tPos = getConePoint(treeHeight, treeRadius);
        // Push slightly inward or outward depending on type
        tData.push(tPos);

        // Scatter positions
        sData.push(getRandomSpherePoint(scatterRad));

        // Random rotations
        rRot.push(new THREE.Euler(
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI
        ));
    }
    return { treeData: tData, scatterData: sData, randomRotations: rRot };
  }, [count]);

  // Current state tracking for animation
  const currentPositions = useMemo(() => {
      // Initialize at scatter position
      return scatterData.map(v => v.clone());
  }, [scatterData]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
      if(!meshRef.current) return;
      // Initial placement
      scatterData.forEach((pos, i) => {
          dummy.position.copy(pos);
          dummy.rotation.copy(randomRotations[i]);
          dummy.scale.setScalar(scale);
          dummy.updateMatrix();
          meshRef.current!.setMatrixAt(i, dummy.matrix);
      });
      meshRef.current.instanceMatrix.needsUpdate = true;
  }, [scatterData, randomRotations, scale, dummy]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const isTree = mode === 'TREE_SHAPE';
    
    // Heavier objects move slower (lower damping factor)
    // weight 1.0 (heavy) -> slower smooth time (e.g., 2.5s)
    // weight 0.1 (light) -> faster smooth time (e.g., 1.0s)
    const smoothTime = 1.0 + weight * 1.5;

    let needsUpdate = false;

    for (let i = 0; i < count; i++) {
        const target = isTree ? treeData[i] : scatterData[i];
        const current = currentPositions[i];

        // Animate position
        const dist = current.distanceTo(target);
        if (dist > 0.01) {
            easing.damp3(current, target, smoothTime, delta);
            needsUpdate = true;
        } else {
            // If very close, just snap (optional, but saves calc)
            // current.copy(target);
            // Keeping damp for continuous subtle adjustment is fine
        }

        // Add subtle floating rotation
        const time = state.clock.elapsedTime;
        dummy.rotation.x = randomRotations[i].x + Math.sin(time * 0.5 + i) * 0.1;
        dummy.rotation.y = randomRotations[i].y + time * 0.2 * (i % 2 === 0 ? 1 : -1);
        dummy.rotation.z = randomRotations[i].z;

        dummy.position.copy(current);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        meshRef.current.setMatrixAt(i, dummy.matrix);
    }

    if (needsUpdate || !isTree) { // Always update if not fully settled or if we want rotation
         meshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow receiveShadow>
      {type === 'box' ? <boxGeometry /> : <sphereGeometry args={[1, 16, 16]} />}
      <meshStandardMaterial 
        color={color} 
        roughness={type === 'box' ? 0.3 : 0.1} 
        metalness={type === 'box' ? 0.4 : 0.9}
        emissive={color}
        emissiveIntensity={0.2}
      />
    </instancedMesh>
  );
};

export default Ornaments;