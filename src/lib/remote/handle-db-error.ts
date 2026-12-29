import { error } from '@sveltejs/kit';

import { InvalidOperationError, NotFoundError } from '#db/errors';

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
