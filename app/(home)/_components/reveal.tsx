import React from 'react';
import { cn } from '@/lib/utils';

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  // 'load' plays once when the page opens (above the fold); 'scroll' plays as it scrolls into view
  on?: 'load' | 'scroll';
  // Seconds, for staggering 'load' animations
  delay?: number;
};

// Fades content up into place. CSS only (see globals.css), so the content is in the HTML
// and visible even before JavaScript loads; reduced-motion users get no animation.
const Reveal = ({ children, className, on = 'scroll', delay = 0 }: RevealProps) => {
  return (
    <div
      className={cn(on === 'load' ? 'animate-fade-up' : 'reveal-on-scroll', className)}
      style={on === 'load' && delay ? { animationDelay: `${delay}s` } : undefined}
    >
      {children}
    </div>
  );
};

export default Reveal;
