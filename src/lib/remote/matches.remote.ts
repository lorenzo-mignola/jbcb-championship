import { command, query } from '$app/server';
import { z } from 'zod';

import { getNextMatches, saveMatch } from '#db/matches';
import { MatchSchema } from '#types/match.type';

import { withRemoteErrorHandling } from './handle-db-error';

const SaveMatchInputSchema = z.object({
  categoryId: z.string(),
  match: MatchSchema,
});

export const saveMatchCommand = command(
  SaveMatchInputSchema,
  async ({ categoryId, match }) =>
    withRemoteErrorHandling(() => saveMatch(categoryId, match)),
);

export const getNextMatchesQuery = query(
  z.string(),
  async categoryId => withRemoteErrorHandling(() => getNextMatches(categoryId)),
);
