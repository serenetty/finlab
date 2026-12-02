import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Check, FileUp, Sparkles, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import DemoButton from '@/components/shared/demoButton/demoButton';
import BrowserFrame from './browserFrame';
import FloatingCard from './floatingCard';
import Reveal from './reveal';

const highlights = ['Free to use', 'No credit card required', 'Try it without signing up'];

const Hero = () => {
  return (
    <section className='relative isolate overflow-hidden'>
      {/* Soft brand glow and a faint grid that fades out from the top */}
      <div
        aria-hidden
        className='absolute inset-x-0 top-0 -z-10 h-[760px] bg-[radial-gradient(ellipse_70%_60%_at_50%_0%,var(--color-primary-200),transparent)] dark:opacity-25'
      />
      <div
        aria-hidden
        className='absolute inset-x-0 top-0 -z-10 h-[760px] bg-[linear-gradient(to_right,rgba(9,69,84,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(9,69,84,0.06)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_60%_55%_at_50%_0%,black,transparent)]'
      />

      <div className='container pb-20 pt-16 md:pb-28 md:pt-24'>
        <Reveal on='load' className='mx-auto max-w-3xl text-center'>
          <span className='inline-flex items-center gap-2 rounded-full border border-primary-200 bg-surface/80 px-3 py-1 text-xs font-medium text-primary-800 dark:border-primary-800 dark:text-primary-200 shadow-sm md:text-sm'>
            <Sparkles className='size-3.5 text-primary-500' />
            Personal and business finances in one place
          </span>
          <h1 className='section-title mt-6 md:text-6xl md:leading-[1.08] lg:text-7xl'>
            See exactly where your money goes
          </h1>
          <p className='mx-auto mt-6 max-w-xl text-base text-secondary-400 md:text-lg'>
            Track your accounts, categorize every transaction, import bank statements and compare each
            period with the last, all from one clear dashboard.
          </p>

          <div className='mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row'>
            <Button
              asChild
              size='lg'
              className='shadow-[0_8px_24px_-8px_rgba(24,125,126,0.7)] transition-transform hover:-translate-y-0.5'
            >
              <Link href='/onboarding/account-type'>
                Get started
                <ArrowRight />
              </Link>
            </Button>
            <DemoButton className='h-10 px-6 transition-transform hover:-translate-y-0.5' />
          </div>

          <ul className='mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-secondary-400'>
            {highlights.map((highlight) => (
              <li key={highlight} className='flex items-center gap-1.5'>
                <Check className='size-4 text-primary-500' />
                {highlight}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal on='load' delay={0.15} className='relative mx-auto mt-16 max-w-5xl'>
          {/* Details taken from the screenshot's own sample data */}
          <FloatingCard className='-left-10 bottom-10 w-56 lg:-left-20' delay={0.6}>
            <div className='flex items-center gap-3'>
              <span className='flex size-9 items-center justify-center rounded-xl bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300'>
                <TrendingUp className='size-4' />
              </span>
              <div>
                <p className='text-xs text-secondary-400'>Income this period</p>
                <p className='text-lg font-bold tracking-tight text-secondary-500'>$15,863.78</p>
              </div>
            </div>
          </FloatingCard>
          <FloatingCard className='-right-6 -top-8 w-60 lg:-right-16' delay={1.2}>
            <div className='flex items-center gap-3'>
              <span className='flex size-9 items-center justify-center rounded-xl bg-primary-700 text-white'>
                <FileUp className='size-4' />
              </span>
              <div>
                <p className='text-sm font-semibold text-secondary-500'>Statement imported</p>
                <p className='text-xs text-secondary-400'>48 transactions categorized</p>
              </div>
            </div>
          </FloatingCard>

          <BrowserFrame>
            <Image
              src='/images/landing-page/dashboard.png'
              width={1440}
              height={960}
              alt='Finlab dashboard with income, expenses and remaining balance, a daily transactions chart and spending by category'
              className='h-auto w-full'
              sizes='(min-width: 1024px) 1024px, 100vw'
              priority
            />
          </BrowserFrame>
        </Reveal>
      </div>
    </section>
  );
};

export default Hero;
