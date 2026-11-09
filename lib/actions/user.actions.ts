'use server';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';
import { BusinessIndustry  } from '@prisma/client';
import { signInSchema } from '@/app/(auth)/_lib/schema';
import { comparePasswords, generateSalt, hashPassword } from '@/app/(auth)/_lib/utils/passwordHasher';
import { removeUserFromSession } from '@/app/(auth)/_lib/utils/session/session';
import { AppError } from '../errors/appError';
import { createUserSession } from '@/app/(auth)/_lib/utils/session/createUserSession';
import { LoginParams } from '@/types/client/entities';
import { onboardingSchema, OnboardingSchema } from '@/features/onboarding/schema';

// Helper function to map industry strings to BusinessIndustry enum
function mapToBusinessIndustry(industry: string): BusinessIndustry {
  const industryMap: Record<string, BusinessIndustry> = {
    'Technology': BusinessIndustry.TECHNOLOGY,
    'Finance': BusinessIndustry.FINANCE,
    'Healthcare': BusinessIndustry.HEALTHCARE,
    'Retail': BusinessIndustry.RETAIL,
    'Manufacturing': BusinessIndustry.MANUFACTURING,
    'Education': BusinessIndustry.EDUCATION,
    'Hospitality': BusinessIndustry.HOSPITALITY,
    'Construction': BusinessIndustry.CONSTRUCTION,
    'Real Estate': BusinessIndustry.REAL_ESTATE,
    'Transportation': BusinessIndustry.TRANSPORTATION,
    'Other': BusinessIndustry.OTHER,
  };

  const mappedIndustry = industryMap[industry];
  if (!mappedIndustry) {
    const validIndustries = Object.keys(industryMap).join(', ');
    throw new AppError('INVALID_INDUSTRY', `Invalid industry: ${industry}. Valid options: ${validIndustries}`, 400);
  }

  return mappedIndustry;
}

type ActionResult = { success: true } | { success: false; error: string };

// Errors thrown in a server action reach the browser without their class, and in production
// without their message, so the page could only ever say "unexpected error". Expected
// failures are therefore returned as values instead of thrown.
function toFailure(error: unknown, fallback: string): { success: false; error: string } {
  if (error instanceof AppError) {
    return { success: false, error: error.message };
  }
  console.error(`${fallback}:`, error);
  // Show the real cause while developing; keep internals private in production
  const detail = process.env.NODE_ENV === 'development' && error instanceof Error ? ` (${error.message})` : '';
  return { success: false, error: `${fallback}${detail}` };
}

// ================ SIGN IN ================

// One message for unknown email and wrong password, so the form doesn't reveal which
// email addresses have accounts
const INVALID_LOGIN = 'Invalid email or password';

export async function signIn(unsafeData: LoginParams): Promise<ActionResult> {
  try {
    const { success, data } = signInSchema.safeParse(unsafeData);

    if (!success) {
      throw new AppError('INVALID_CREDENTIALS', INVALID_LOGIN, 400);
    }

    const user = await prisma.user.findFirst({
      where: { email: data.email },
      select: {
        id: true,
        password: true,
        salt: true,
        email: true,
        role: true,
        businessId: true,
      }
    });

    if (user == null) {
      throw new AppError('INVALID_CREDENTIALS', INVALID_LOGIN, 400);
    }

    const isCorrectPassword = await comparePasswords({
      hashedPassword: user.password,
      password: data.password,
      salt: user.salt
    });

    if (!isCorrectPassword) {
      throw new AppError('INVALID_CREDENTIALS', INVALID_LOGIN, 400);
    }

    await createUserSession({
      id: user.id,
      role: user.role.roleType,
      businessId: user.businessId
    }, await cookies());

    return { success: true };

  } catch (error) {
    return toFailure(error, 'Could not sign in');
  }
}

// ================ SIGN UP ================
export async function completeOnboarding(unsafeData: OnboardingSchema): Promise<ActionResult> {
  try {
    // Validate the data
    const { success, data, error } = onboardingSchema.safeParse(unsafeData);

    if (!success) {
      // Name the failing fields (never their values) so the problem can be found
      const fields = [...new Set(error.issues.map((issue) => issue.path.join('.') || 'form'))];
      console.error('Onboarding validation failed:', error.issues);
      throw new AppError('VALIDATION_ERROR', `Some details are invalid or missing: ${fields.join(', ')}`, 400);
    }

    // Check if user with this email already exists
    const existingUser = await prisma.user.findFirst({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new AppError('USER_EXISTS', 'User with this email already exists', 400);
    }

    // Check if business already exists
    const existingBusiness = await prisma.business.findFirst({
      where: { name: data.businessName },
    });

    if (existingBusiness) {
      throw new AppError('BUSINESS_EXISTS', 'Business with this name already exists', 400);
    }

    // Get the user role from the database
    const userRole = await prisma.userRole.findUnique({
      where: { id: data.roleId },
    });

    if (!userRole) {
      throw new AppError('INVALID_ROLE', 'Invalid user role', 400);
    }

    // Hash password
    const salt = generateSalt();
    const hashedPassword = await hashPassword(data.password, salt);

    // Ensure address is not null
    if (!data.address) {
      throw new AppError('ADDRESS_REQUIRED', 'Address information is required', 400);
    }
    if (!data.accountType) {
      throw new AppError('ACCOUNT_TYPE_REQUIRED', 'Account type is required', 400);
    }
    const address = data.address;

    // One transaction: a failure can't leave an orphaned address or business behind
    const user = await prisma.$transaction(async (tx) => {
      const createdAddress = await tx.address.create({
        data: {
          street: address.street,
          city: address.city,
          state: address.state,
          postalCode: address.postalCode,
          countryId: address.countryId,
        },
      });

      const business = await tx.business.create({
        data: {
          name: data.businessName,
          industry: mapToBusinessIndustry(data.industry),
          currencyId: data.currencyId,
          addressId: createdAddress.id,
        },
      });

      return tx.user.create({
        data: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          password: hashedPassword,
          salt,
          addressId: createdAddress.id,
          phoneNumber: data.phoneNumber,
          businessId: business.id,
          roleId: userRole.id,
          dateOfBirth: data.dateOfBirth,
        },
        select: { id: true, businessId: true },
      });
    });

    await createUserSession(
      { id: user.id, role: userRole.roleType, businessId: user.businessId },
      await cookies()
    );

    // Only a flag: this goes to the browser, so never return the user row (password hash, salt)
    return { success: true };

  } catch (error) {
    return toFailure(error, 'Could not create your account');
  }
}

// ================ LOG OUT ================

export async function logOut() {

  await removeUserFromSession(await cookies());
  redirect('/');
}
