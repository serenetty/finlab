import React from 'react';
import { FileUp, Landmark, LayoutDashboard, ListFilter, PieChart, ShieldCheck } from 'lucide-react';
import SectionHeading from './sectionHeading';

const features = [
  {
    icon: LayoutDashboard,
    title: 'Your finances at a glance',
    description: 'Income, expenses and what remains for any date range, each compared with the previous period.',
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
  {
    icon: PieChart,
    title: 'Spending by category',
    description: 'See which categories cost the most, as area, bar, line, pie, radar or radial charts.',
  },
  {
    icon: ShieldCheck,
    title: 'Private by design',
    description: 'Each business’s data stays separate, passwords are salted and hashed, and no ID numbers are collected.',
  },
];

const Features = () => {
  return (
    <section id='features' className='scroll-mt-16 bg-secondary-50 py-20 md:py-28'>
      <div className='container'>
        <SectionHeading
          eyebrow='Features'
          title='Everything you need to stay on top of your money'
          description='Simple tools that turn scattered accounts and statements into a clear picture.'
        />

        <div className='mx-auto mt-14 grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-3'>
          {features.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className='rounded-2xl border border-secondary-200/70 bg-white p-6 transition-shadow hover:shadow-[0_12px_30px_-12px_rgba(9,69,84,0.25)]'
            >
              <div className='flex size-11 items-center justify-center rounded-xl bg-primary-100 text-primary-700'>
                <Icon className='size-5' />
              </div>
              <h3 className='mt-5 text-lg font-semibold text-secondary-500'>{title}</h3>
              <p className='mt-2 text-sm leading-6 text-secondary-400'>{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
