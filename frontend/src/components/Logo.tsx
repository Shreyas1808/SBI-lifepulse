import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

export const Logo: React.FC<LogoProps> = ({ className = '', size = 40 }) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div 
        className="relative overflow-hidden shrink-0 rounded-xl bg-white flex items-center justify-center border border-gray-100/50"
        style={{ width: size, height: size }}
      >
        <img
          src="/logo.png"
          className="w-full h-full object-contain"
          style={{
            transform: 'scale(1.45)',
            transformOrigin: 'top center',
          }}
          alt="SBI LifePulse Logo"
        />
      </div>
      <div className="flex flex-col">
        <span className="font-sans font-extrabold tracking-tight text-secondary leading-none text-xl">
          SBI <span className="text-primary">LifePulse</span>
        </span>
        <span className="text-[10px] text-gray-500 font-medium tracking-wide">
          FINANCIAL MILESTONES
        </span>
      </div>
    </div>
  );
};
export default Logo;
