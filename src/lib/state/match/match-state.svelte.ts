import { setAutoFreeze } from 'immer';
import { untrack } from 'svelte';

import type { JudokaType, Match } from '#types/match.type';

import { judokaPointsState } from './judoka-points-state.svelte';
import {
  applyClearSpecialOutcome,
  applyDirectHansokuMake,
  applyDoubleHansokuMake,
  applyForfeit,
  applyScoreWinner,
  applyShidoDisqualification,
} from './match-outcomes';
import {
  decrementIppon,
  decrementShido,
  decrementWazari,
  decrementYuko,
  incrementIppon,
  incrementShido,
  incrementWazari,
  incrementYuko,
} from './match-score-mutations';
import { getAutomaticOutcomeKind } from './match-winner-rules';
import { osaekomiState } from './osaekomi-state.svelte';
import { timerState } from './timer-state.svelte';

setAutoFreeze(false);

class MatchState {
  match = $state<Match | undefined>(undefined);

  ippon(type: JudokaType) {
    incrementIppon(this.match, type);
  }

  wazari(type: JudokaType) {
    incrementWazari(this.match, type);
  }

  yuko(type: JudokaType) {
    incrementYuko(this.match, type);
  }

  shido(type: JudokaType) {
    incrementShido(this.match, type);
  }

  removeIppon(type: JudokaType) {
    decrementIppon(this.match, type);
  }

  removeWazari(type: JudokaType) {
    decrementWazari(this.match, type);
  }

  removeYuko(type: JudokaType) {
    decrementYuko(this.match, type);
  }

  removeShido(type: JudokaType) {
    decrementShido(this.match, type);
  }

  directHansokuMake(loserType: JudokaType, excludeLoser = false) {
    if (!this.match) {
      return;
    }
    const updated = applyDirectHansokuMake(
      this.match,
      loserType,
      excludeLoser,
      this.#timerSnapshot(),
    );
    this.#commitOutcome(updated);
  }

  forfeit(loserType: JudokaType) {
    if (!this.match) {
      return;
    }
    const updated = applyForfeit(this.match, loserType, this.#timerSnapshot());
    this.#commitOutcome(updated);
  }

  doubleHansokuMake() {
    if (!this.match) {
      return;
    }
    this.#commitOutcome(applyDoubleHansokuMake(this.match, this.#timerSnapshot()));
  }

  clearSpecialOutcome() {
    if (!this.match) {
      return;
    }
    this.match = applyClearSpecialOutcome(this.match);
  }

  #timerSnapshot() {
    return {
      isGoldenScore: timerState.isGoldenScore,
      timer: timerState.timer,
    };
  }

  #commitOutcome(updated: Match | undefined) {
    if (!updated) {
      return;
    }
    this.match = updated;
    timerState.stopByWinner();
  }

  watchWinnerOrLoser(type: JudokaType) {
    $effect(() => {
      const match = this.match;
      if (!match || match.winner) {
        return;
      }

      const outcome = getAutomaticOutcomeKind(match, type, {
        isOverTimer: osaekomiState.isExtraTime
          || timerState.isGoldenScore
          || timerState.timer === 0,
        isPinnedInOsaekomi: Boolean(osaekomiState.type) && osaekomiState.type !== type,
        points: judokaPointsState[type],
      });
      if (!outcome) {
        return;
      }

      untrack(() => {
        const snapshot = this.#timerSnapshot();
        const updated = outcome === 'score'
          ? applyScoreWinner(match, type, snapshot)
          : applyShidoDisqualification(match, type, snapshot);
        this.#commitOutcome(updated);
      });
    });
  }
}

export const matchState = new MatchState();
