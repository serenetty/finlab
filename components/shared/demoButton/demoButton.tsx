'use client';

import { useTransition } from 'react';
import { unstable_rethrow } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { LoaderIcon } from '@/components/assets/icons/loaderIcon';
import { startDemo } from '@/lib/actions/demo.actions';
import { DemoButtonProps } from './demoButton.types';

// Starts a private demo with simulated data, then lands on the dashboard
const DemoButton = ({ className, variant = 'outline' }: DemoButtonProps) => {
  const [isPending, startTransition] = useTransition();

  const handleClick = () => {
    startTransition(async () => {
      try {
        const result = await startDemo();
        if (result?.error) {
          toast.error(result.error);
        }
      } catch (error) {
        // Let Next.js handle its own redirect/navigation signals
        unstable_rethrow(error);
        console.error('Starting the demo failed:', error);
        toast.error('Could not start the demo. Please try again.');
      }
    });
  };

  return (
    <Button
      type="button"
      variant={variant}
      className={className}
      disabled={isPending}
      onClick={handleClick}
    >
      {isPending ? (
        <>
          <LoaderIcon className="size-4 animate-spin" />
          Preparing your demo...
        </>
      ) : 'Try the demo'}
    </Button>
  );
};

export default DemoButton;
