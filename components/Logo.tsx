
import React from 'react';

interface LogoProps {
  onClick?: () => void;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ onClick, className = "" }) => {
  return (
    <div 
      onClick={onClick}
      className={`cursor-pointer group relative flex items-center justify-center transition-transform hover:scale-105 active:scale-95 ${className}`}
      title="GeoVeriFi System"
    >
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="40" height="40" rx="10" fill="url(#logo-gradient)" />
        <path d="M12 10C12 8.89543 12.8954 8 14 8H26C27.1046 8 28 8.89543 28 10V30C28 31.1046 27.1046 32 26 32H14C12.8954 32 12 31.1046 12 30V10Z" stroke="white" strokeWidth="2" strokeLinecap="round"/>
        <path d="M16 14H24M16 20H24M16 26H20" stroke="white" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.8"/>
        <circle cx="20" cy="20" r="14" stroke="white" strokeWidth="1.5" strokeOpacity="0.2" className="group-hover:stroke-blue-200 transition-colors" />
        <defs>
          <linearGradient id="logo-gradient" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop stopColor="#2563EB" />
            <stop offset="1" stopColor="#0891B2" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute -inset-1 bg-blue-400 rounded-xl opacity-0 group-hover:opacity-20 blur-sm transition-opacity"></div>
    </div>
  );
};
