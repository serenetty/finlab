import React from 'react';
import Link from 'next/link';
import CompanyLogo from '@/components/shared/companyLogo/companyLogo';

const Footer = () => {
  return (
    <footer className='border-t border-secondary-200/70 bg-surface'>
      <div className='container flex flex-col items-center justify-between gap-4 py-8 sm:flex-row'>
        <CompanyLogo className='w-auto' />
        <nav className='flex gap-6 text-sm text-secondary-400'>
          <Link href='/sign-in' className='hover:text-secondary-500'>Sign in</Link>
          <Link href='/onboarding/account-type' className='hover:text-secondary-500'>Get started</Link>
        </nav>
        <p className='text-sm text-secondary-400'>© {new Date().getFullYear()} Finlab</p>
      </div>
    </footer>
  );
};

export default Footer;
