import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import DemoButton from '@/components/shared/demoButton/demoButton';
import Reveal from './reveal';

const CallToAction = () => {
  return (
    <section className='bg-surface py-20 md:py-28'>
      <Reveal className='container'>
        <div className='relative isolate mx-auto max-w-5xl overflow-hidden rounded-3xl bg-primary-900 px-6 py-16 text-center md:px-16'>
          <div
            aria-hidden
            className='absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_80%_at_50%_120%,var(--color-primary-600),transparent)]'
          />
          <div
            aria-hidden
            className='absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_50%,black,transparent)]'
          />
          <h2 className='text-3xl font-bold tracking-tighter text-white md:text-5xl'>
            Take control of your finances today
          </h2>
          <p className='mx-auto mt-4 max-w-xl text-base text-primary-100/80 md:text-lg'>
            Create a free account in a few minutes, or explore a demo filled with a year of sample data.
          </p>
          <div className='mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row'>
            <Button asChild size='lg' className='bg-white text-primary-900 hover:bg-primary-50'>
              <Link href='/onboarding/account-type'>
                Get started
                <ArrowRight />
              </Link>
            </Button>
            <DemoButton
              variant='ghost'
              className='h-10 border border-white/30 px-6 text-white hover:bg-white/10 hover:text-white'
            />
          </div>
        </div>
      </Reveal>
    </section>
  );
};

export default CallToAction;
