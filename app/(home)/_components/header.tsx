'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import ProfileDropdown from '@/components/shared/profileDropdown/profileDropdown';
import CompanyLogo from '@/components/shared/companyLogo/companyLogo';
import { useSession } from '@/features/auth/hooks/use-session';
import ThemeToggle from '@/components/shared/themeToggle/themeToggle';

const navLinks = [
  { href: '#features', label: 'Features' },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#testimonials', label: 'Testimonials' },
];

const Header = () => {
  const session = useSession();

  return (
    <header className='sticky top-0 z-50 border-b border-secondary-200/60 bg-surface/75 backdrop-blur-lg'>
      <div className='container flex h-16 items-center justify-between gap-6'>
        <CompanyLogo className='w-auto' />

        <nav className='hidden items-center gap-8 text-sm font-medium text-secondary-400 md:flex'>
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className='transition-colors hover:text-secondary-500'>
              {link.label}
            </a>
          ))}
        </nav>

        <div className='flex items-center gap-2'>
          <ThemeToggle />
          {session.user ? (
            <>
              <Button asChild size='sm'>
                <Link href='/dashboard'>Go to dashboard</Link>
              </Button>
              <ProfileDropdown
                firstName={session.user.firstName}
                lastName={session.user.lastName}
                email={session.user.email}
                className='hidden md:block'
              />
            </>
          ) : (
            <>
              <Button asChild size='sm' variant='ghost' className='hidden sm:inline-flex'>
                <Link href='/sign-in'>Sign in</Link>
              </Button>
              <Button asChild size='sm'>
                <Link href='/onboarding/account-type'>Get started</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
