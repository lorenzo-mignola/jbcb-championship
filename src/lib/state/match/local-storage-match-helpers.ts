import type { Category } from '#types/category.type';
import type { Match } from '#types/match.type';

export type StoredMatchType = null | 'medal' | 'repechage';

export interface InitializeArguments {
  category?: Pick<Category, 'name' | 'duration'> & { id: string };
  isMedalMatch?: boolean;
  isRepechage: boolean;
  match?: Match;
  nextMatch?: Match;
  phaseLabel?: string;
}

export const DEFAULT_MATCH: Match = {
  blue: undefined,
  finalTime: null,
  goldenScore: null,
  id: '',
  white: undefined,
};

export function getNextMatchInfo(
  nextMatch: Match | undefined,
): Pick<Match, 'white' | 'blue' | 'id'> {
  if (!nextMatch) {
    return {
      id: '',
    };
  }

  return {
    blue: nextMatch.blue,
    id: nextMatch.id,
    white: nextMatch.white,
  };
}

export function resolveMatchType(
  isMedalMatch: boolean | undefined,
  isRepechage: boolean,
): StoredMatchType {
  if (isMedalMatch) {
    return 'medal';
  }
  if (isRepechage) {
    return 'repechage';
  }
  return null;
}
