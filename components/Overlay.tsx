import React from 'react';
import { useStore } from '../store';

const Overlay: React.FC = () => {
  const { mode, toggleMode } = useStore();

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-8 md:p-12 z-10 text-[#d4af37]">
      {/* Header */}
      <div className="flex flex-col items-center md:items-start space-y-2 animate-fade-in-down">
        <h1 className="font-['Cinzel'] text-4xl md:text-5xl font-bold tracking-widest uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] bg-clip-text text-transparent bg-gradient-to-b from-[#ffd700] to-[#b8860b]">
          Arix Signature
        </h1>
        <div className="h-px w-32 bg-gradient-to-r from-transparent via-[#d4af37] to-transparent" />
        <h2 className="font-['Playfair_Display'] text-xl italic tracking-wide text-[#e8e8e8] drop-shadow-md">
          The Interactive Holiday Experience
        </h2>
      </div>

      {/* Center Action */}
      <div className="absolute inset-0 flex items-end justify-center pb-12 md:pb-16 pointer-events-none">
        <div className="pointer-events-auto group flex flex-col items-center gap-4">
            <button
                onClick={toggleMode}
                className="relative overflow-hidden px-12 py-4 bg-[#012b18]/80 backdrop-blur-sm border border-[#d4af37]/50 rounded-full transition-all duration-500 hover:bg-[#005c35] hover:scale-105 hover:shadow-[0_0_30px_rgba(212,175,55,0.4)] group-hover:border-[#d4af37]"
            >
                <span className="font-['Cinzel'] text-lg font-bold tracking-widest text-[#d4af37] group-hover:text-white transition-colors">
                    {mode === 'TREE_SHAPE' ? 'Scatter Elements' : 'Assemble Tree'}
                </span>
                {/* Shine effect */}
                <div className="absolute top-0 -inset-full h-full w-1/2 z-5 block transform -skew-x-12 bg-gradient-to-r from-transparent to-white opacity-20 group-hover:animate-shine" />
            </button>
            <p className="font-['Playfair_Display'] text-sm text-[#d4af37]/60 tracking-wider">
                Click to interact with the magic
            </p>
        </div>
      </div>

      {/* Footer Info */}
      <div className="hidden md:flex flex-col items-end justify-end text-right font-['Playfair_Display'] text-[#d4af37]/70 text-sm">
        <p>Interactive 3D WebGL</p>
        <p>React Three Fiber • Custom Shaders</p>
      </div>
      
      <style jsx>{`
        @keyframes shine {
            100% {
                left: 125%;
            }
        }
        .animate-shine {
            animation: shine 1s;
        }
      `}</style>
    </div>
  );
};

export default Overlay;