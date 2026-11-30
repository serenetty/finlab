import React from 'react';
import Image from 'next/image';
import BrowserFrame from './browserFrame';

const steps = [
  {
    title: 'Create your account',
    description: 'Set up your profile and business in a few short steps.',
  },
  {
    title: 'Bring in your money',
    description: 'Add accounts by hand, connect a bank or import a CSV statement.',
  },
  {
    title: 'Understand your spending',
    description: 'Categorize transactions and follow the trends on your dashboard.',
  },
];

const HowItWorks = () => {
  return (
    <section id='how-it-works' className='scroll-mt-16 bg-white py-20 md:py-28'>
      <div className='container'>
        <div className='mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[2fr_3fr] lg:gap-16'>
          <div>
            <p className='text-sm font-semibold uppercase tracking-wider text-primary-600'>How it works</p>
            <h2 className='section-title mt-3'>Up and running in minutes</h2>
            <p className='mt-4 text-base text-secondary-400 md:text-lg'>
              No spreadsheets to maintain. Get your transactions in, and Finlab keeps them organized.
            </p>

            <ol className='mt-10 space-y-8'>
              {steps.map((step, index) => (
                <li key={step.title} className='flex gap-4'>
                  <span className='flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-700 text-sm font-semibold text-white'>
                    {index + 1}
                  </span>
                  <div>
                    <h3 className='font-semibold text-secondary-500'>{step.title}</h3>
                    <p className='mt-1 text-sm leading-6 text-secondary-400'>{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <BrowserFrame>
            <Image
              src='/images/landing-page/transactions.png'
              width={1440}
              height={900}
              alt='Finlab transactions table with dates, categories, payees, amounts and accounts'
              className='h-auto w-full'
              sizes='(min-width: 1024px) 640px, 100vw'
            />
          </BrowserFrame>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
