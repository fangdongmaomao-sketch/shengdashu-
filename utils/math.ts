import * as THREE from 'three';

// Helper to get random point in sphere
export const getRandomSpherePoint = (radius: number): THREE.Vector3 => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = Math.cbrt(Math.random()) * radius;
  const sinPhi = Math.sin(phi);
  return new THREE.Vector3(
    r * sinPhi * Math.cos(theta),
    r * sinPhi * Math.sin(theta),
    r * Math.cos(phi)
  );
};

// Helper to get point on a cone (Christmas tree shape)
// height: total height, radius: base radius
export const getConePoint = (height: number, radius: number, layers: number = 10): THREE.Vector3 => {
  // Use a spiral distribution for better aesthetics
  const y = Math.random() * height; // Height position (0 is bottom)
  
  // Radius at this height (linear taper)
  const currentRadiusMax = (1 - y / height) * radius;
  
  // Randomize radius slightly for volume, but bias towards surface
  const r = Math.sqrt(Math.random()) * currentRadiusMax; 
  
  const theta = Math.random() * Math.PI * 2;
  
  // Center the tree vertically around 0
  return new THREE.Vector3(
    r * Math.cos(theta),
    y - height / 2, 
    r * Math.sin(theta)
  );
};

export const Colors = {
  emeraldDark: new THREE.Color('#012b18'),
  emeraldLight: new THREE.Color('#005c35'),
  gold: new THREE.Color('#FFD700'),
  goldLight: new THREE.Color('#FFF8DC'),
  bg: '#000804'
};