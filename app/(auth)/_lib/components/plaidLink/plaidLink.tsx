import React, { useCallback, useEffect, useState } from 'react';
import { PlaidLinkOnSuccess, PlaidLinkOptions, usePlaidLink } from 'react-plaid-link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { PlaidLinkProps } from './plaidLink.types';
import { createLinkToken, exchangePublicToken } from '@/lib/actions/plaid.actions';
import ConnectBankIcon from '@/components/assets/icons/connectBankIcon';

const PlaidLink = ({ user, variant } : PlaidLinkProps) => {

  const router = useRouter();

  const [token, setToken] = useState('');
  // Depend on the id, not the user object: a new object on each render re-ran the effect
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    // The server identifies the user from the session, so nothing user-related is sent
    createLinkToken()
      .then((data) => {
        if (!cancelled) setToken(data.linkToken ?? '');
      })
      .catch((error) => console.error('Could not prepare "Connect bank":', error));
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const onSuccess = useCallback<PlaidLinkOnSuccess>(async (public_token: string) => {
    if (!public_token) {
	  console.error('No public token received');
	  return;
    }
    await exchangePublicToken({ publicToken: public_token });

    router.push('/dashboard');
    router.refresh();
  }, [router]);

  const config: PlaidLinkOptions ={
    token,
    onSuccess
  };

  const { open, ready } = usePlaidLink(config);
  return (
    <>
      { variant === 'primary' ?
        (<div className='flex flex-col gap-2'>
          <Button
            onClick={() => open()}
            disabled={!ready}
            variant='default'
            className='plaidlink-primary'
          >
            Connect bank
          </Button>
          {/* lib/plaid.ts always uses Plaid's sandbox, which only accepts its test login */}
          <p className='text-xs text-gray-500'>
            Sandbox mode: pick any bank and sign in with <code>user_good</code> / <code>pass_good</code>.
          </p>
        </div>)
        : variant === 'ghost' ?
          <Button onClick={() => open()} disabled={!ready} variant='ghost' className='plaidlink-ghost'>
            <ConnectBankIcon />
            <p className='hidden text-base font-semibold text-secondary-500 xl:block'>
				Connect bank
            </p>
          </Button>
          : (
            // Disabled until a link token exists (none when Plaid isn't configured)
            <button onClick={() => open()} disabled={!ready} className='disabled:opacity-50'>
			  <p>
				Connect bank
			  </p>
            </button>
          )
      }
    </>
  );
};

export default PlaidLink;
