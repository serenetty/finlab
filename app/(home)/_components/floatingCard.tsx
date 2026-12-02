import React from 'react';
import { cn } from '@/lib/utils';

type FloatingCardProps = {
  children: React.ReactNode;
  className?: string;
  // Seconds, so several cards don't move in step
  delay?: number;
};

// A small card that drifts gently up and down next to the hero screenshot (CSS animation)
const FloatingCard = ({ children, className, delay = 0 }: FloatingCardProps) => {
  return (
    <div
      className={cn(
        'animate-float absolute z-10 hidden rounded-2xl border border-secondary-200/70 bg-surface p-4 shadow-[0_20px_50px_-20px_rgba(9,69,84,0.45)] md:block',
        className
      )}
      style={delay ? { animationDelay: `${delay}s` } : undefined}
    >
      {children}
    </div>
  );
};

export default FloatingCard;
