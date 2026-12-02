import React from 'react';
import { cn } from '@/lib/utils';

// A minimal browser window around a product screenshot
const BrowserFrame = ({ children, className }: { children: React.ReactNode; className?: string }) => {
  return (
    <div
      className={cn(
        'rounded-2xl border border-secondary-200 bg-surface p-2 shadow-[0_30px_80px_-30px_rgba(9,69,84,0.45)]',
        className
      )}
    >
      <div className='flex items-center gap-1.5 px-2 pb-2 pt-1' aria-hidden>
        <span className='size-2.5 rounded-full bg-secondary-200' />
        <span className='size-2.5 rounded-full bg-secondary-200' />
        <span className='size-2.5 rounded-full bg-secondary-200' />
      </div>
      <div className='overflow-hidden rounded-xl border border-secondary-100'>{children}</div>
    </div>
  );
};

export default BrowserFrame;
