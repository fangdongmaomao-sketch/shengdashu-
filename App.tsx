import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import Experience from './components/Experience';
import Overlay from './components/Overlay';
import { Colors } from './utils/math';

function App() {
  return (
    <div className="w-full h-screen relative bg-black">
      <Overlay />
      
      <Canvas
        shadows
        camera={{ position: [0, 2, 18], fov: 45 }}
        dpr={[1, 2]} // Optimize pixel ratio
        gl={{ 
            antialias: false, // Let post-processing handle AA usually, or turn off for performance
            toneMappingExposure: 1.2
        }} 
      >
        <color attach="background" args={[Colors.bg]} />
        
        {/* Fog to blend the floor into darkness */}
        <fog attach="fog" args={[Colors.bg, 15, 35]} />

        <Suspense fallback={null}>
          <Experience />
        </Suspense>

        <EffectComposer disableNormalPass>
            {/* Luxurious Bloom */}
            <Bloom 
                luminanceThreshold={0.8} // Only very bright things glow (gold/lights)
                mipmapBlur 
                intensity={1.5} 
                radius={0.6}
            />
            <Bloom 
                luminanceThreshold={0} 
                mipmapBlur 
                intensity={0.2} 
                radius={0.8}
            />
            {/* Film Noise for cinematic texture */}
            <Noise opacity={0.02} />
            {/* Vignette to focus center */}
            <Vignette eskil={false} offset={0.1} darkness={1.1} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}

export default App;