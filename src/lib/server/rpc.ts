import type { z } from 'zod';

import { error } from '@sveltejs/kit';
import { command, getRequestEvent, query } from '$app/server';

import { InvalidOperationError, NotFoundError } from './errors';

type SchemaOutput<S extends z.ZodType> = NonNullable<S['~standard']['types']>['output'];

export function assertAdmin(): void {
  const { locals } = getRequestEvent();
  if (!locals.user || !locals.isAllowed) {
    error(401, 'Unauthorized');
  }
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

export function adminCommand<Schema extends z.ZodType, Output>(
  schema: Schema,
  fn: (arg: SchemaOutput<Schema>) => Promise<Output>,
) {
  return command(schema, async (arg) => {
    assertAdmin();
    return withRemoteErrorHandling(() => fn(arg));
  });
}

export function adminQuery<Schema extends z.ZodType, Output>(
  schema: Schema,
  fn: (arg: SchemaOutput<Schema>) => Promise<Output>,
) {
  return query(schema, async (arg) => {
    assertAdmin();
    return withRemoteErrorHandling(() => fn(arg));
  });
}
