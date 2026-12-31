import { z } from 'zod';

import { getNextMatches, saveMatch } from '#server/matches';
import { operatorCommand, operatorQuery } from '#server/rpc';
import { SaveMatchInputSchema } from '#types/remote-inputs';

export const saveMatchCommand = operatorCommand(
  SaveMatchInputSchema,
  async ({ categoryId, match }) => saveMatch(categoryId, match),
);

export const getNextMatchesQuery = operatorQuery(
  z.string(),
  async categoryId => getNextMatches(categoryId),
);
