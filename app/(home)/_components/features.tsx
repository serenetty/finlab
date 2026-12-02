import React from 'react';
import Image from 'next/image';
import { FileUp, Landmark, LayoutDashboard, ListFilter, PieChart, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import SectionHeading from './sectionHeading';
import Reveal from './reveal';

const smallFeatures = [
  {
    icon: PieChart,
    title: 'Spending by category',
    description: 'See which categories cost the most, as area, bar, line, pie, radar or radial charts.',
  },
  {
    icon: ListFilter,
    title: 'Every transaction, organized',
    description: 'Filter, sort, edit and bulk-delete transactions across all of your accounts in one table.',
  },
  {
    icon: FileUp,
    title: 'Import bank statements',
    description: 'Upload a CSV, match its columns, preview the result, then import everything in one go.',
  },
  {
    icon: Landmark,
    title: 'Connect your bank',
    description: 'Link accounts through Plaid to bring in balances and recent transactions automatically.',
  },
];

// Same shares as the dashboard screenshot's simulated data
const categoryShares = [
  { name: 'Food & Drink', share: 35, color: 'bg-primary-300' },
  { name: 'Groceries', share: 21, color: 'bg-primary-700' },
  { name: 'Housing', share: 11, color: 'bg-[#E2967A]' },
  { name: 'Other', share: 33, color: 'bg-[#F0675C]' },
];

const CategoryBreakdown = () => (
  <div className='mt-auto pt-8' aria-hidden>
    <div className='flex h-2.5 overflow-hidden rounded-full'>
      {categoryShares.map((category) => (
        <span key={category.name} className={category.color} style={{ width: `${category.share}%` }} />
      ))}
    </div>
    <ul className='mt-5 space-y-3'>
      {categoryShares.map((category) => (
        <li key={category.name} className='flex items-center justify-between text-sm'>
          <span className='flex items-center gap-2 text-secondary-500'>
            <span className={cn('size-2.5 rounded-full', category.color)} />
            {category.name}
          </span>
          <span className='font-medium tabular-nums text-secondary-400'>{category.share}%</span>
        </li>
      ))}
    </ul>
  </div>
);

const cardClass =
  'group h-full rounded-3xl border border-secondary-200/70 bg-surface p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-20px_rgba(9,69,84,0.3)]';

const FeatureIcon = ({ icon: Icon, className }: { icon: typeof PieChart; className?: string }) => (
  <div
    className={cn(
      'flex size-11 items-center justify-center rounded-xl bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300 transition-colors duration-300 group-hover:bg-primary-700 group-hover:text-white',
      className
    )}
  >
    <Icon className='size-5' />
  </div>
);

const Features = () => {
  return (
    <section id='features' className='scroll-mt-16 bg-secondary-50 py-20 md:py-28'>
      <div className='container'>
        <Reveal>
          <SectionHeading
            eyebrow='Features'
            title='Everything you need to stay on top of your money'
            description='Simple tools that turn scattered accounts and statements into a clear picture.'
          />
        </Reveal>

        <div className='mx-auto mt-14 grid max-w-6xl gap-5 md:grid-cols-2 lg:grid-cols-3'>
          {/* Large card with a glimpse of the real dashboard */}
          <Reveal className='md:col-span-2'>
            <div className={cn(cardClass, 'flex flex-col overflow-hidden p-0')}>
              <div className='p-7 pb-0'>
                <FeatureIcon icon={LayoutDashboard} />
                <h3 className='mt-5 text-xl font-semibold text-secondary-500'>Your finances at a glance</h3>
                <p className='mt-2 max-w-md text-sm leading-6 text-secondary-400'>
                  Income, expenses and what remains for any date range, each compared with the previous
                  period so you can tell at once whether things are getting better.
                </p>
              </div>
              <div className='relative mt-7 h-56 overflow-hidden pl-7 md:h-64'>
                <div className='overflow-hidden rounded-tl-2xl border-l border-t border-secondary-200/70 shadow-[0_-10px_40px_-20px_rgba(9,69,84,0.35)]'>
                  <Image
                    src='/images/landing-page/dashboard.png'
                    width={1440}
                    height={960}
                    alt=''
                    className='h-auto w-[130%] max-w-none transition-transform duration-500 group-hover:-translate-y-2'
                    sizes='(min-width: 1024px) 900px, 130vw'
                  />
                </div>
                <div aria-hidden className='pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-surface' />
              </div>
            </div>
          </Reveal>

          {smallFeatures.map((feature, index) => (
            <Reveal key={feature.title}>
              <div className={cn(cardClass, 'flex flex-col')}>
                <FeatureIcon icon={feature.icon} />
                <h3 className='mt-5 text-lg font-semibold text-secondary-500'>{feature.title}</h3>
                <p className='mt-2 text-sm leading-6 text-secondary-400'>{feature.description}</p>
                {index === 0 && <CategoryBreakdown />}
              </div>
            </Reveal>
          ))}

          {/* Full-width security card */}
          <Reveal className='md:col-span-2 lg:col-span-3'>
            <div className='relative isolate flex flex-col gap-6 overflow-hidden rounded-3xl bg-primary-900 p-8 md:flex-row md:items-center md:p-10'>
              <div
                aria-hidden
                className='absolute inset-0 -z-10 bg-[radial-gradient(ellipse_50%_120%_at_100%_50%,var(--color-primary-700),transparent)]'
              />
              <div className='flex size-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-primary-200 ring-1 ring-white/15'>
                <ShieldCheck className='size-7' />
              </div>
              <div>
                <h3 className='text-xl font-semibold text-white'>Private by design</h3>
                <p className='mt-2 max-w-2xl text-sm leading-6 text-primary-100/75 md:text-base'>
                  Each business’s data stays separate from every other, passwords are salted and hashed, and
                  Finlab never asks for government ID numbers.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default Features;
