import { produce, setAutoFreeze } from 'immer';
import { untrack } from 'svelte';

import type { JudokaType, Match } from '../../types/match.type';

import { getOpponentType } from '../../utils/judoka-utils';
import { judokaPointsState } from './judoka-points-state.svelte';
import { osaekomiState } from './osaekomi-state.svelte';
import { timerState } from './timer-state.svelte';

setAutoFreeze(false);

class MatchState {
  match = $state<Match | undefined>(undefined);

  #getJudokaByType(type: JudokaType) {
    return this.match?.[type];
  }

  ippon(type: JudokaType) {
    const judoka = this.#getJudokaByType(type);
    if (!judoka) {
      return;
    }
    judoka.ippon += 1;
  }

  wazari(type: JudokaType) {
    const judoka = this.#getJudokaByType(type);
    if (!judoka) {
      return;
    }
    judoka.wazari += 1;
  }

  yuko(type: JudokaType) {
    const judoka = this.#getJudokaByType(type);
    if (!judoka) {
      return;
    }
    const yuko = judoka.yuko ?? 0;
    judoka.yuko = yuko + 1;
  }

  shido(type: JudokaType) {
    const judoka = this.#getJudokaByType(type);
    if (!judoka) {
      return;
    }
    judoka.shido += 1;
  }

  removeIppon(type: JudokaType) {
    const judoka = this.#getJudokaByType(type);
    if (!judoka) {
      return;
    }
    if (judoka.ippon > 0) {
      judoka.ippon -= 1;
    }
    if (this.match?.winner) {
      this.match.winner = undefined;
    }
  }

  removeWazari(type: JudokaType) {
    const judoka = this.#getJudokaByType(type);
    if (!judoka) {
      return;
    }
    if (judoka.wazari > 0) {
      judoka.wazari -= 1;
    }
    if (this.match?.winner) {
      this.match.winner = undefined;
    }
  }

  removeYuko(type: JudokaType) {
    const judoka = this.#getJudokaByType(type);
    if (!judoka) {
      return;
    }
    const yuko = judoka.yuko ?? 0;
    if (yuko > 0) {
      judoka.yuko = yuko - 1;
    }
    if (this.match?.winner) {
      this.match.winner = undefined;
    }
  }

  removeShido(type: JudokaType) {
    const judoka = this.#getJudokaByType(type);
    if (!judoka) {
      return;
    }
    const previousShido = judoka.shido;
    if (judoka.shido > 0) {
      judoka.shido -= 1;
    }
    const opponentType = getOpponentType(type);
    // If shido drops from 3 to 2, reverse disqualification Hansoku-make
    if (previousShido === 3 && this.match?.winner === opponentType) {
      this.match.winner = undefined;
      this.match.winReason = undefined;
      this.match.excludeLoser = undefined;
    }
  }

  directHansokuMake(loserType: JudokaType, excludeLoser = false) {
    const match = this.match;
    if (!match) {
      return;
    }

    const opponentType = getOpponentType(loserType);
    if (!opponentType || !match[opponentType]) {
      return;
    }

    this.match = produce(match, (draft) => {
      draft.winner = opponentType;
      draft.winReason = 'hansoku_make';
      draft.excludeLoser = excludeLoser || undefined;
      draft.finalTime = timerState.timer;
      draft.goldenScore = timerState.isGoldenScore;
    });
    this.#stopTimers();
  }

  forfeit(loserType: JudokaType) {
    const match = this.match;
    if (!match) {
      return;
    }

    const opponentType = getOpponentType(loserType);
    if (!opponentType || !match[opponentType]) {
      return;
    }

    this.match = produce(match, (draft) => {
      draft.winner = opponentType;
      draft.winReason = 'forfeit';
      draft.excludeLoser = true;
      draft.finalTime = timerState.timer;
      draft.goldenScore = timerState.isGoldenScore;
    });
    this.#stopTimers();
  }

  doubleHansokuMake() {
    const match = this.match;
    if (!match) {
      return;
    }

    this.match = produce(match, (draft) => {
      draft.winner = 'none';
      draft.winReason = 'hansoku_make';
      draft.excludeLoser = undefined;
      draft.finalTime = timerState.timer;
      draft.goldenScore = timerState.isGoldenScore;
    });
    this.#stopTimers();
  }

  clearSpecialOutcome() {
    if (!this.match) {
      return;
    }

    this.match = produce(this.match, (draft) => {
      draft.winner = undefined;
      draft.winReason = undefined;
      draft.excludeLoser = undefined;
      draft.finalTime = null;
      draft.goldenScore = null;
    });
  }

  #winner(type: JudokaType) {
    if (!this.match) {
      return;
    }

    const matchUpdated = produce(this.match, (match) => {
      if (!match?.[type]) {
        return;
      }
      match.winner = type;
      match.finalTime = timerState.timer;
      match.goldenScore = timerState.isGoldenScore;
    });
    this.match = matchUpdated;
    this.#stopTimers();
  }

  #disqualification(type: JudokaType) {
    const match = this.match;
    if (!match) {
      return;
    }

    const opponentType = getOpponentType(type);
    if (!opponentType) {
      return false;
    }

    const opponent = match[opponentType];
    if (!opponent) {
      return;
    }

    const matchUpdated = produce(this.match, (match) => {
      if (!match?.[opponentType]) {
        return;
      }

      match.winner = opponentType;
      match.winReason = 'hansoku_make';
      match.excludeLoser = undefined;
      match.finalTime = timerState.timer;
      match.goldenScore = timerState.isGoldenScore;
    });

    this.match = matchUpdated;
    this.#stopTimers();
  };

  #stopTimers() {
    timerState.stopByWinner();
  };

  #isWinnerByWazari(type: JudokaType) {
    const match = this.match;
    if (!match) {
      return false;
    }

    const wazari = match[type]?.wazari ?? 0;
    const opponentType = getOpponentType(type);
    if (!opponentType) {
      return false;
    }
    const judoka = match[type]!;
    const opponent = match[opponentType]!;

    if (judoka.ippon > 0 || opponent.ippon > 0) {
      return false;
    }

    const wazariOpponent = match[opponentType]?.wazari ?? 0;
    const ipponOpponent = match[opponentType]?.ippon ?? 0;
    if (ipponOpponent || wazariOpponent >= 2) {
      return false;
    }

    if (wazari === 0) {
      return false;
    }

    return wazari > wazariOpponent;
  }

  #isWinnerByYuko(type: JudokaType) {
    const match = this.match;
    if (!match) {
      return false;
    }

    const opponentType = getOpponentType(type);
    if (!opponentType) {
      return false;
    }
    const judoka = match[type];
    const opponent = match[opponentType];
    if (!judoka || !opponent) {
      return false;
    }

    if (judoka.ippon > 0 || opponent.ippon > 0) {
      return false;
    }

    const wazari = judoka.wazari ?? 0;
    const wazariOpponent = opponent.wazari ?? 0;
    if (wazari !== wazariOpponent) {
      return false;
    }

    const yuko = judoka.yuko ?? 0;
    const yukoOpponent = opponent.yuko ?? 0;
    if (yuko === 0) {
      return false;
    }

    return yuko > yukoOpponent;
  }

  watchWinnerOrLoser(type: JudokaType) {
    $effect(() => {
      const match = this.match;
      if (match?.winner) {
        return;
      }

      const points = judokaPointsState[type];
      if (points.ippon === 1 || points.wazari === 2) {
        untrack(() => {
          this.#winner(type);
        });
        return;
      }

      const isOverTimer = osaekomiState.isExtraTime
        || timerState.isGoldenScore
        || timerState.timer === 0;
      const isPinnedInOsaekomi
        = Boolean(osaekomiState.type) && osaekomiState.type !== type;
      if (
        isOverTimer
        && !isPinnedInOsaekomi
        && (this.#isWinnerByWazari(type) || this.#isWinnerByYuko(type))
      ) {
        untrack(() => {
          this.#winner(type);
        });
        return;
      }

      const judoka = match?.[type];
      if (judoka?.shido === 3) {
        untrack(() => {
          this.#disqualification(type);
        });
      }
    });
  }
}

export const matchState = new MatchState();
