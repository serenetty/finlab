import { cookies } from 'next/headers';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { getUserFromSession } from './utils/session/session';
import { prisma } from '@/lib/prisma';

type FullUser = Exclude<
  Awaited<ReturnType<typeof getUserFromDb>>,
  undefined | null
>

type User = Exclude<
  Awaited<ReturnType<typeof getUserFromSession>>,
  undefined | null
>

function _getCurrentUser(options: {
  withFullUser: true
  redirectIfNotFound: true
}): Promise<FullUser>
function _getCurrentUser(options: {
  withFullUser: true
  redirectIfNotFound?: false
}): Promise<FullUser | null>
function _getCurrentUser(options: {
  withFullUser?: false
  redirectIfNotFound: true
}): Promise<User>
function _getCurrentUser(options?: {
  withFullUser?: false
  redirectIfNotFound?: false
}): Promise<User | null>
async function _getCurrentUser({
  withFullUser = false,
  redirectIfNotFound = false,
} = {}) {
  const user = await getUserFromSession(await cookies());

  if (user == null) {
    if (redirectIfNotFound) return redirect('/sign-in');
    return null;
  }

  if (withFullUser) {
    const fullUser = await getUserFromDb(user.id);
    // The session can outlive the user (e.g. an expired demo that was cleaned up):
    // treat that as signed out instead of throwing on every page.
    if (fullUser == null) {
      if (redirectIfNotFound) return redirect('/sign-in');
      return null;
    }
    return fullUser;
  }

  return user;
}

export const getCurrentUser = cache(_getCurrentUser);

function getUserFromDb(id: string) {
  return prisma.user.findFirst({
    where: { id },
    select: {
      id: true,
	  firstName: true,
	  lastName: true,
	  businessId: true,
	  roleId: true,
	  email: true,
	  phoneNumber: true,
	  profilePhotoUrl: true,
	  address: {
        select: {
          id: true,
          street: true,
          city: true,
          state: true,
          postalCode: true,
		  countryId: true
        }
	  }
    },
  });
}
