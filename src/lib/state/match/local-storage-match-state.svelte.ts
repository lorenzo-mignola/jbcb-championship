import type { JudokaType, Match } from '#types/match.type';

import type { InitializeArguments, StoredMatchType } from './local-storage-match-helpers';

import { persistLocalStore } from '../utils/persist-local-state.svelte';
import {
  DEFAULT_MATCH,
  getNextMatchInfo,

  resolveMatchType,

} from './local-storage-match-helpers';

class LocalStorageMatchState {
  #localStorageMatch = persistLocalStore<Match>('jbcb-championship-match', DEFAULT_MATCH);
  #localStorageCategoryName = persistLocalStore('jbcb-championship-category-name', '');
  #localStorageTime = persistLocalStore('jbcb-championship-time', 0);
  #localStorageOsaekomi = persistLocalStore('jbcb-championship-osaekomi', 0);
  #localStorageGoldenScore = persistLocalStore('jbcb-championship-golden-score', false);
  #localStorageMatchType = persistLocalStore<StoredMatchType>(
    'jbcb-championship-match-type',
    null,
  );

  #localStoragePhaseLabel = persistLocalStore('jbcb-championship-phase-label', '');

  #localStorageNextMatch = persistLocalStore<Pick<Match, 'white' | 'blue' | 'id'>>(
    'jbcb-championship-next-match',
    DEFAULT_MATCH,
  );

  #localStorageOsaekomiType = persistLocalStore<JudokaType | ''>(
    'jbcb-championship-osaekomi-type',
    '',
  );

  #errorMatches = persistLocalStore<Match[]>('jbcb-championship-error', []);

  get match() {
    return this.#localStorageMatch.current;
  }

  set match(match: Match) {
    this.#localStorageMatch.current = match;
  }

  get categoryName() {
    return this.#localStorageCategoryName.current;
  }

  get matchType() {
    return this.#localStorageMatchType.current;
  }

  get phaseLabel() {
    return this.#localStoragePhaseLabel.current;
  }

  get nextMatch() {
    return this.#localStorageNextMatch.current;
  }

  get time() {
    return this.#localStorageTime.current;
  }

  set time(time: number) {
    this.#localStorageTime.current = time;
  }

  get osaekomiTime() {
    return this.#localStorageOsaekomi.current;
  }

  set osaekomiTime(timer: number) {
    this.#localStorageOsaekomi.current = timer;
  }

  get goldenScore() {
    return this.#localStorageGoldenScore.current;
  }

  set goldenScore(isGoldenScore: boolean) {
    this.#localStorageGoldenScore.current = isGoldenScore;
  }

  get osaekomiType() {
    return this.#localStorageOsaekomiType.current;
  }

  set osaekomiType(type: JudokaType | '') {
    this.#localStorageOsaekomiType.current = type;
  }

  get errorMatches() {
    return this.#errorMatches.current;
  }

  resetStorageMatch() {
    this.#localStorageMatch.current = DEFAULT_MATCH;
    this.#localStorageNextMatch.current = DEFAULT_MATCH;
    this.#localStorageCategoryName.current = '';
    this.#localStorageTime.current = 0;
    this.#localStorageOsaekomi.current = 0;
    this.#localStorageOsaekomiType.current = '';
    this.#localStorageGoldenScore.current = false;
    this.#localStorageMatchType.current = null;
    this.#localStoragePhaseLabel.current = '';
  }

  initialize({
    category,
    isMedalMatch,
    isRepechage,
    match,
    nextMatch,
    phaseLabel,
  }: InitializeArguments) {
    if (match) {
      this.#localStorageMatch.current = match;
    }
    this.#localStorageMatchType.current = resolveMatchType(isMedalMatch, isRepechage);
    this.#localStoragePhaseLabel.current = phaseLabel ?? '';
    this.#localStorageCategoryName.current = category?.name || '';
    this.#localStorageNextMatch.current = getNextMatchInfo(nextMatch);
  }
}

export const localStorageMatchState = new LocalStorageMatchState();
