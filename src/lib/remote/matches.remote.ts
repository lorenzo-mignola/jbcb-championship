import { z } from 'zod';

import { getNextMatches, saveMatch } from '#server/matches';
import { adminCommand, adminQuery } from '#server/rpc';
import { SaveMatchInputSchema } from '#types/remote-inputs';

export const saveMatchCommand = adminCommand(
  SaveMatchInputSchema,
  async ({ categoryId, match }) => saveMatch(categoryId, match),
);

export const getNextMatchesQuery = adminQuery(
  z.string(),
  async categoryId => getNextMatches(categoryId),
);
