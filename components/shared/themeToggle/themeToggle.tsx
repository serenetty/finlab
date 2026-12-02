'use client';

import React from 'react';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';

// Switches between light and dark. Both icons are rendered and CSS picks one,
// so the server HTML matches whatever theme the browser ends up with.
const ThemeToggle = ({ className }: { className?: string }) => {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type='button'
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
      aria-label='Toggle dark mode'
      title='Toggle dark mode'
      className={cn(
        'inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-secondary-400 transition-colors hover:bg-secondary-100 hover:text-secondary-500',
        className
      )}
    >
      <Moon className='size-[18px] dark:hidden' />
      <Sun className='hidden size-[18px] dark:block' />
    </button>
  );
};

export default ThemeToggle;
