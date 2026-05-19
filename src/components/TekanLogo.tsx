import React from 'react';
import { useAppState } from '../state';

interface TekanLogoProps {
  className?: string;
  size?: number | string;
  hideText?: boolean;
}

export default function TekanLogo({ className = '', size = '100%', hideText = false }: TekanLogoProps) {
  const { state } = useAppState();

  if (state.customLogoUrl) {
    return (
      <div 
        className={`flex flex-col items-center justify-center select-none ${className}`}
        style={{ width: size, height: 'auto' }}
      >
        <img 
          src={state.customLogoUrl} 
          alt="AWAKE Logo" 
          className="max-w-full h-auto object-contain"
          referrerPolicy="no-referrer"
        />
        {!hideText && (
          <div className="flex flex-col items-center mt-6">
            <span className="text-[54px] font-serif leading-none tracking-[0.25em] text-[#0f766e] font-black drop-shadow-sm">
              AWAKE
            </span>
            <span className="text-[11px] font-sans font-bold tracking-[0.35em] text-[#0d9488] mt-3 text-center uppercase opacity-90">
              Advancing Women as Key Entrepreneurs
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div 
      className={`flex flex-col items-center justify-center select-none ${className}`}
      style={{ width: size, height: 'auto' }}
      id="awake-logo-container"
    >
      <svg 
        viewBox="0 0 500 500" 
        className="w-full h-auto drop-shadow-md"
        id="awake-logo-svg"
      >
        <defs>
          <linearGradient id="purpleGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#7e22ce" />
          </linearGradient>
          <linearGradient id="tealGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2dd4bf" />
            <stop offset="100%" stopColor="#0f766e" />
          </linearGradient>
          <filter id="womanShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.2" />
          </filter>
        </defs>

        <g id="awake-symbol-main" transform="translate(250, 230)">
          {/* Wings - Left Side */}
          <g id="wings-left" transform="translate(-10, 0)">
            {/* Top Purple Wing Segments */}
            <path d="M-5,-20 C-60,-50 -200,-160 -240,-80 C-260,-30 -150,40 -5,25" fill="url(#purpleGradient)" />
            <path d="M-10,-60 C-80,-110 -220,-140 -250,-100 C-270,-60 -160,20 -10,15" fill="#c084fc" opacity="0.6" />
            
            {/* Bottom Teal Wing Segments */}
            <path d="M-5,35 C-50,55 -180,140 -180,200 C-180,240 -110,230 -5,80" fill="url(#tealGradient)" />
            <path d="M-10,70 C-40,90 -120,180 -110,225 C-100,250 -40,240 -5,110" fill="#5eead4" opacity="0.7" />
          </g>

          {/* Wings - Right Side (Mirrored) */}
          <g id="wings-right" transform="translate(10, 0)">
            {/* Top Purple Wing Segments */}
            <path d="M5,-20 C60,-50 200,-160 240,-80 C260,-30 150,40 5,25" fill="url(#purpleGradient)" />
            <path d="M10,-60 C80,-110 220,-140 250,-100 C270,-60 160,20 10,15" fill="#c084fc" opacity="0.6" />
            
            {/* Bottom Teal Wing Segments */}
            <path d="M5,35 C50,55 180,140 180,200 C180,240 110,230 5,80" fill="url(#tealGradient)" />
            <path d="M10,70 C40,90 120,180 110,225 C100,250 40,240 5,110" fill="#5eead4" opacity="0.7" />
          </g>

          {/* The Flying/Growing Woman Silhouette */}
          <g id="woman-silhouette-action" transform="translate(0, -10)" filter="url(#womanShadow)">
            {/* Head Reaching High */}
            <circle cx="0" cy="-135" r="22" fill="#111" />
            
            {/* Arms Becoming Wings (Strong Reaching Shape) */}
            <path d="M-8,-110 C-40,-130 -100,-170 -140,-200 Q-150,-215 -130,-215 C-90,-190 -30,-140 -5,-120" fill="#111" />
            <path d="M8,-110 C40,-130 100,-170 140,-200 Q150,-215 130,-215 C90,-190 30,-140 5,-120" fill="#111" />

            {/* Elegant, Strong Body */}
            <path d="M0,-120 
                     C14,-120 28,-100 28,-60 
                     C28,-25 10,-5 18,40 
                     C30,90 45,140 10,240 
                     C2,260 -2,260 -10,240
                     C-45,140 -30,90 -18,40
                     C-10,-5 -28,-25 -28,-60
                     C-28,-100 -14,-120 0,-120 Z" fill="#111" />
            
            {/* Gown/Flow Detail suggesting flight/lift */}
            <path d="M-22,120 Q-40,180 -10,240 L10,240 Q40,180 22,120" fill="#111" />
          </g>
        </g>
      </svg>

      {/* Premium Typography */}
      {!hideText && (
        <div className="flex flex-col items-center mt-6">
          <span className="text-[54px] font-serif leading-none tracking-[0.25em] text-[#0f766e] font-black drop-shadow-sm">
            AWAKE
          </span>
          <span className="text-[11px] font-sans font-bold tracking-[0.35em] text-[#0d9488] mt-3 text-center uppercase opacity-90">
            Advancing Women as Key Entrepreneurs
          </span>
        </div>
      )}
    </div>
  );
}
