import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import DemoButton from '@/components/shared/demoButton/demoButton';
import BrowserFrame from './browserFrame';

const highlights = ['Free to use', 'No credit card required', 'Try it without signing up'];

const Hero = () => {
  return (
    <section className='relative isolate overflow-hidden'>
      <div
        aria-hidden
        className='absolute inset-x-0 top-0 -z-10 h-[720px] bg-[radial-gradient(ellipse_70%_60%_at_50%_0%,var(--color-primary-200),transparent)]'
      />
      <div className='container pb-20 pt-16 md:pb-28 md:pt-24'>
        <div className='mx-auto max-w-3xl text-center'>
          <span className='tag bg-white/70'>Personal and business finances in one place</span>
          <h1 className='section-title mt-6 md:text-6xl md:leading-[1.1]'>See exactly where your money goes</h1>
          <p className='mx-auto mt-6 max-w-xl text-base text-secondary-400 md:text-lg'>
            Track your accounts, categorize every transaction, import bank statements and compare each
            period with the last, all from one clear dashboard.
          </p>

          <div className='mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row'>
            <Button asChild size='lg'>
              <Link href='/onboarding/account-type'>
                Get started
                <ArrowRight />
              </Link>
            </Button>
            <DemoButton className='h-10 px-6' />
          </div>

          <ul className='mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-secondary-400'>
            {highlights.map((highlight) => (
              <li key={highlight} className='flex items-center gap-1.5'>
                <Check className='size-4 text-primary-500' />
                {highlight}
              </li>
            ))}
          </ul>
        </div>

        <BrowserFrame className='mx-auto mt-16 max-w-5xl'>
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
      </div>
    </section>
  );
};

export default Hero;
