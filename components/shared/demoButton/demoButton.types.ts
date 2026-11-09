import type { ComponentProps } from 'react';
import type { Button } from '@/components/ui/button';

export type DemoButtonProps = {
  className?: string;
  variant?: ComponentProps<typeof Button>['variant'];
};
