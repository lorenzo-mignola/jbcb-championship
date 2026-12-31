import type { CategoryStore } from '#server/db/store';
import type {
  BracketsCategory,
  Category,
  CategoryDraft,
  DoublePoolCategory,
} from '#types/category.type';
import type { Match } from '#types/match.type';

import { advanceCategory, getPendingMatches } from '#server/categories';
import { firestoreCategoryStore } from '#server/db/firestore-store';
import { NotFoundError } from '#server/errors';

export interface MatchPhase {
  isMedalMatch: boolean;
  label: string;
}

const EMPTY_PHASE: MatchPhase = { isMedalMatch: false, label: '' };

const WINNER_ROUND_LABELS: Record<number, string> = {
  2: 'Semifinale',
  4: 'Quarti',
  8: 'Ottavi',
};

function hasMatch(matches: Match[], matchId: string): boolean {
  return matches.some(match => match.id === matchId);
}

function getDoublePoolMatchPhase(
  category: DoublePoolCategory,
  matchId: string,
): MatchPhase {
  if (category.finalMatch.id === matchId) {
    return { isMedalMatch: true, label: 'Finale Oro' };
  }
  if (hasMatch(category.semifinals, matchId)) {
    return { isMedalMatch: false, label: 'Semifinale' };
  }
  if (hasMatch(category.pools.A, matchId)) {
    return { isMedalMatch: false, label: 'Pool A' };
  }
  if (hasMatch(category.pools.B, matchId)) {
    return { isMedalMatch: false, label: 'Pool B' };
  }
  return EMPTY_PHASE;
}

function getWinnerRoundPhase(
  matchesCount: number,
  isFinalRound: boolean,
): MatchPhase {
  if (isFinalRound) {
    return { isMedalMatch: true, label: 'Finale Oro' };
  }
  return {
    isMedalMatch: false,
    label: WINNER_ROUND_LABELS[matchesCount] ?? 'Eliminatorie',
  };
}

function getBracketsMatchPhase(
  category: BracketsCategory,
  matchId: string,
): MatchPhase {
  const totalRounds = category.rounds.length;

  for (let roundIndex = 0; roundIndex < totalRounds; roundIndex++) {
    const round = category.rounds[roundIndex];

    if (hasMatch(round.winner, matchId)) {
      return getWinnerRoundPhase(round.winner.length, roundIndex === totalRounds - 1);
    }

    if (hasMatch(round.repechage, matchId)) {
      const isBronzeFinal = roundIndex === totalRounds - 2;
      return {
        isMedalMatch: isBronzeFinal,
        label: isBronzeFinal
          ? 'Finale Bronzo'
          : 'Ripescaggio',
      };
    }

    if (hasMatch(round.loser, matchId)) {
      return { isMedalMatch: false, label: 'Ripescaggio' };
    }
  }

  return EMPTY_PHASE;
}

export function getMatchPhase(category: Category, matchId: string): MatchPhase {
  switch (category.type) {
    case 'pool':
      return { isMedalMatch: false, label: 'Girone Unico' };
    case 'double_pool':
      return getDoublePoolMatchPhase(category, matchId);
    case 'brackets':
      return getBracketsMatchPhase(category, matchId);
  }
}

export async function saveMatch(
  categoryId: string,
  matchUpdated: Match,
  store: CategoryStore = firestoreCategoryStore,
): Promise<Category> {
  return store.runTransaction(async (tx) => {
    const category = await tx.get(categoryId);
    if (!category) {
      throw new NotFoundError(`Category ${categoryId} not found`);
    }

    const categoryUpdated = advanceCategory(category, matchUpdated);
    const { id, ...categoryDraft } = categoryUpdated;
    tx.set(id, categoryDraft as CategoryDraft);

    return categoryUpdated;
  });
}

export async function getNextMatches(
  categoryId: string,
  store: CategoryStore = firestoreCategoryStore,
): Promise<Match[]> {
  const category = await store.getById(categoryId);
  if (!category) {
    return [];
  }
  return getPendingMatches(category);
}
