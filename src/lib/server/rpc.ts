import type { User } from 'better-auth';
import type { z } from 'zod';

import { error } from '@sveltejs/kit';
import { command, getRequestEvent, query } from '$app/server';

import type { AccessAccount } from '#types/account.type';

import { InvalidOperationError, NotFoundError } from './errors';

type SchemaOutput<S extends z.ZodType> = NonNullable<S['~standard']['types']>['output'];

export interface AuthenticatedContext {
  account: AccessAccount;
  user: User;
}

export function assertOperator(): AuthenticatedContext {
  const { locals } = getRequestEvent();
  if (!locals.user) {
    error(401, 'Unauthorized');
  }
  if (!locals.user.emailVerified || locals.account?.status !== 'approved') {
    error(403, 'Forbidden');
  }
  return {
    account: locals.account,
    user: locals.user,
  };
}

export function assertAdmin(): AuthenticatedContext {
  const ctx = assertOperator();
  if (ctx.account.role !== 'admin') {
    error(403, 'Forbidden');
  }
  return ctx;
}

export async function withRemoteErrorHandling<T>(
  action: () => Promise<T>,
): Promise<T> {
  try {
    return await action();
  } catch (err) {
    if (err instanceof NotFoundError) {
      error(404, err.message);
    }
    if (err instanceof InvalidOperationError) {
      error(400, err.message);
    }
    throw err;
  }
}

export function operatorCommand<Schema extends z.ZodType, Output>(
  schema: Schema,
  fn: (arg: SchemaOutput<Schema>, ctx: AuthenticatedContext) => Promise<Output>,
) {
  return command(schema, async (arg) => {
    const ctx = assertOperator();
    return withRemoteErrorHandling(() => fn(arg, ctx));
  });
}

export function operatorQuery<Schema extends z.ZodType, Output>(
  schema: Schema,
  fn: (arg: SchemaOutput<Schema>, ctx: AuthenticatedContext) => Promise<Output>,
) {
  return query(schema, async (arg) => {
    const ctx = assertOperator();
    return withRemoteErrorHandling(() => fn(arg, ctx));
  });
}

export function adminCommand<Schema extends z.ZodType, Output>(
  schema: Schema,
  fn: (arg: SchemaOutput<Schema>, ctx: AuthenticatedContext) => Promise<Output>,
) {
  return command(schema, async (arg) => {
    const ctx = assertAdmin();
    return withRemoteErrorHandling(() => fn(arg, ctx));
  });
}

export function adminQuery<Schema extends z.ZodType, Output>(
  schema: Schema,
  fn: (arg: SchemaOutput<Schema>, ctx: AuthenticatedContext) => Promise<Output>,
) {
  return query(schema, async (arg) => {
    const ctx = assertAdmin();
    return withRemoteErrorHandling(() => fn(arg, ctx));
  });
}
