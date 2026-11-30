import React from 'react';
import { cn } from '@/lib/utils';

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
  className?: string;
};

const SectionHeading = ({ eyebrow, title, description, className }: SectionHeadingProps) => {
  return (
    <div className={cn('mx-auto max-w-2xl text-center', className)}>
      <p className='text-sm font-semibold uppercase tracking-wider text-primary-600'>{eyebrow}</p>
      <h2 className='section-title mt-3'>{title}</h2>
      {description && (
        <p className='mt-4 text-base text-secondary-400 md:text-lg'>{description}</p>
      )}
    </div>
  );
};

export default SectionHeading;
