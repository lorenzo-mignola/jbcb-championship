import { afterEach, describe, expect, it, vi } from 'vitest';

import type { BracketsCategory } from '../../../types/category.type';
import type { Judoka } from '../../../types/judoka.type';
import type { Match } from '../../../types/match.type';

import { getRanking } from '../../ranking/category';
import { getClubRaking } from '../../ranking/club-ranking';
import { getByeWinner, needSkipMatch } from './auto-update-next-match';
import { createBrackets, updateBrackets } from './brackets';
import { getCurrentMatch } from './get-current-match';

const athletes: Judoka[] = [
  { id: '1', name: '1' },
  { id: '2', name: '2' },
  { id: '3', name: '3' },
  { id: '4', name: '4' },
  { id: '5', name: '5' },
  { id: '6', name: '6' },
  { id: '7', name: '7' },
  { id: '8', name: '8' },
  { id: '9', name: '9' },
  { id: '10', name: '10' },
  { id: '11', name: '11' },
  { id: '12', name: '12' },
  { id: '13', name: '13' },
  { id: '14', name: '14' },
  { id: '15', name: '15' },
  { id: '16', name: '16' },
  { id: '17', name: '17' },
  { id: '18', name: '18' },
  { id: '19', name: '19' },
  { id: '20', name: '20' },
  { id: '21', name: '21' },
  { id: '22', name: '22' },
  { id: '23', name: '23' },
  { id: '24', name: '24' },
  { id: '25', name: '25' },
  { id: '26', name: '26' },
  { id: '27', name: '27' },
  { id: '28', name: '28' },
  { id: '29', name: '29' },
  { id: '30', name: '30' },
  { id: '31', name: '31' },
  { id: '32', name: '32' },
];

describe('createBrackets', () => {
  it.each([
    [
      athletes.slice(0, 4),
      3,
    ],
    [
      athletes.slice(0, 8),
      11,
    ],
    [
      athletes.slice(0, 5),
      11,
    ],
    [
      athletes.slice(0, 7),
      11,
    ],
    [
      athletes.slice(0, 16),
      27,
    ],
    [
      athletes.slice(0, 10),
      27,
    ],
    [
      athletes.slice(0, 14),
      27,
    ],
    [athletes, 59],
    [
      athletes.slice(0, 19),
      59,
    ],
    [
      athletes.slice(0, 24),
      59,
    ],
  ])('should create matches in brackets', (athleteSlice, totalMatches) => {
    const brackets = createBrackets('test', athleteSlice, 0);

    expect(brackets.matches).toHaveLength(totalMatches);
  });

  it.each([
    [
      athletes.slice(0, 4),
      2,
    ],
    [
      athletes.slice(0, 8),
      4,
    ],
    [
      athletes.slice(0, 16),
      8,
    ],
    [athletes, 16],
  ])(
    'should create matches for the first round',
    (athleteSlice, nrFirstRoundMatch) => {
      const brackets = createBrackets('test', athleteSlice, 0);
      const { matches } = brackets;
      const firstRoundMatches = matches.slice(0, nrFirstRoundMatch);
      const otherMatches = matches.slice(nrFirstRoundMatch);

      expect(
        firstRoundMatches.every(match => match.white && match.blue),
      ).toBeTruthy();
      expect(
        otherMatches.every(match => !match.white && !match.blue),
      ).toBeTruthy();
    },
  );

  it.each([
    [
      athletes.slice(0, 4),
    ],
    [
      athletes.slice(0, 7),
    ],
    [
      athletes.slice(0, 8),
    ],
    [
      athletes.slice(0, 16),
    ],
    [athletes],
  ])(
    'should create matches for the first round with every athlete',
    (athleteSlice) => {
      const brackets = createBrackets('test', athleteSlice, 0);
      const { rounds } = brackets;
      const firstRoundMatches = rounds[0];

      const ids = firstRoundMatches.winner
        .flatMap(match => [match.blue?.id, match.white?.id])
        .filter((id): id is string => Boolean(id));

      const setIds = new Set(ids);
      const athleteId = athleteSlice.map(athlete => athlete.id);

      expect(setIds.size).toBe(athleteId.length);
    },
  );

  it.each([
    [
      athletes.slice(0, 5),
      3,
    ],
    [
      athletes.slice(0, 6),
      2,
    ],
    [
      athletes.slice(0, 7),
      1,
    ],
    [
      athletes.slice(0, 9),
      7,
    ],
    [
      athletes.slice(0, 11),
      5,
    ],
    [
      athletes.slice(0, 15),
      1,
    ],
  ])(
    'should create brackets in with missing matches',
    (athleteSlice, missingMatch) => {
      const brackets = createBrackets('test', athleteSlice, 0);

      const { rounds } = brackets;
      const [firstRound] = rounds;
      const missingRounds = firstRound.winner.filter(({ blue, white }) => {
        if (!blue && !white) {
          expect.fail('A match in first round can\'t be empty');
        }
        return !blue || !white;
      });

      expect(missingRounds).toHaveLength(missingMatch);
    },
  );

  it.each([
    [
      athletes.slice(0, 5),
    ],
    [
      athletes.slice(0, 6),
    ],
    [
      athletes.slice(0, 9),
    ],
    [
      athletes.slice(0, 10),
    ],
    [
      athletes.slice(0, 11),
    ],
    [
      athletes.slice(0, 12),
    ],
    [
      athletes.slice(0, 17),
    ],
    [
      athletes.slice(0, 18),
    ],
    [
      athletes.slice(0, 19),
    ],
    [
      athletes.slice(0, 20),
    ],
    [
      athletes.slice(0, 21),
    ],
    [
      athletes.slice(0, 22),
    ],
    [
      athletes.slice(0, 23),
    ],
    [
      athletes.slice(0, 24),
    ],
  ])('should create brackets only odd match', (athleteSlice) => {
    const brackets = createBrackets('test', athleteSlice, 0);

    const { rounds } = brackets;
    const [firstRound] = rounds;
    const evenMatch = firstRound.winner.filter((_, index) => {
      return index % 2 === 0;
    });
    const byeEvenMatch = evenMatch.filter(({ blue, white }) => !white && !blue);

    expect(byeEvenMatch).toHaveLength(0);
  });

  it('should have a current match', () => {
    const brackets = createBrackets('test', athletes.slice(0, 4), 0);

    expect(brackets.currentMatch).toBeDefined();
    expect(brackets.currentMatch).toBeTruthy();
  });
});
describe('updateBrackets', () => {
  it.each([
    [
      athletes.slice(0, 4),
    ],
    [
      athletes.slice(0, 5),
    ],
    [
      athletes.slice(0, 6),
    ],
    [
      athletes.slice(0, 7),
    ],
    [
      athletes.slice(0, 8),
    ],
    [
      athletes.slice(0, 9),
    ],
    [
      athletes.slice(0, 11),
    ],
    [
      athletes.slice(0, 15),
    ],
    [
      athletes.slice(0, 16),
    ],
  ])('should set winner second match', (athleteSlice) => {
    const brackets = createBrackets('test', athleteSlice, 0);
    const matchesSetLengths = brackets.matches.filter(
      ({ blue, white }) => Boolean(white) || Boolean(blue),
    ).length;

    const firstMatch = brackets.rounds[0].winner[1];
    const { blue: blueFirst } = firstMatch;
    const winner = 'blue';

    const secondMatchUpdated: Match = {
      ...firstMatch,
      winner,
    };

    const bracketsUpdated = updateBrackets(
      brackets as BracketsCategory,
      secondMatchUpdated,
    );
    const updatedMatchesSetLengths = bracketsUpdated.matches.filter(
      ({ blue, white }) => Boolean(white) || Boolean(blue),
    ).length;

    expect(bracketsUpdated.rounds[0].winner[1].winner).toBe('blue');
    expect(brackets.matches[1].id).toBe(bracketsUpdated.matches[1].id);
    expect(updatedMatchesSetLengths).toBeGreaterThan(matchesSetLengths);
    expect(bracketsUpdated.rounds[1].winner[0].blue!.id).toBe(blueFirst!.id);
  });

  it.each([
    [
      athletes.slice(0, 4),
    ],
    [
      athletes.slice(0, 5),
    ],
    [
      athletes.slice(0, 6),
    ],
    [
      athletes.slice(0, 7),
    ],
    [
      athletes.slice(0, 8),
    ],
    [
      athletes.slice(0, 9),
    ],
    [
      athletes.slice(0, 11),
    ],
    [
      athletes.slice(0, 15),
    ],
    [
      athletes.slice(0, 16),
    ],
  ])('should set winner first match', (athleteSlice) => {
    const brackets = createBrackets('test', athleteSlice, 0);
    const matchesSetLengths = brackets.matches.filter(
      ({ blue, white }) => Boolean(white) || Boolean(blue),
    ).length;

    const firstMatch = brackets.rounds[0].winner[0];
    const { white: whiteFirst } = firstMatch;
    if (!whiteFirst) {
      expect.fail('white can\'t be undefined');
    }
    const winner = 'white';

    const firstMatchUpdated: Match = {
      ...firstMatch,
      finalTime: 1,
      white: {
        ...whiteFirst,
        ippon: 1,
        shido: 1,
        wazari: 1,
      },
      winner,
    };

    const bracketsUpdated = updateBrackets(
      brackets as BracketsCategory,
      firstMatchUpdated,
    );
    const updatedMatchesSetLengths = bracketsUpdated.matches.filter(
      ({ blue, white }) => Boolean(white) || Boolean(blue),
    ).length;

    expect(bracketsUpdated.rounds[0].winner[0].winner).toBe('white');
    expect(brackets.matches[0].id).toBe(bracketsUpdated.matches[0].id);
    expect(updatedMatchesSetLengths).toBeGreaterThan(matchesSetLengths);

    expect(bracketsUpdated.rounds[1].winner[0].white!).toStrictEqual({
      id: whiteFirst.id,
      ippon: 0,
      name: whiteFirst.name,
      shido: 0,
      wazari: 0,
      yuko: 0,
    });

    expect(bracketsUpdated.rounds[1].winner[0].finalTime).toBeNull();
    expect(bracketsUpdated.rounds[1].winner[0].blue).toBeUndefined();
  });

  it.each([
    [
      athletes.slice(0, 4),
    ],
    [
      athletes.slice(0, 5),
    ],
    [
      athletes.slice(0, 6),
    ],
    [
      athletes.slice(0, 7),
    ],
    [
      athletes.slice(0, 8),
    ],
    [
      athletes.slice(0, 9),
    ],
    [
      athletes.slice(0, 11),
    ],
    [
      athletes.slice(0, 15),
    ],
    [
      athletes.slice(0, 16),
    ],
  ])('should set winner last match', (athleteSlice) => {
    const brackets = createBrackets('test', athleteSlice, 0);

    const firstRound = brackets.rounds[0];
    const lastMatch = firstRound.winner.at(-1)!;
    const { white } = lastMatch;
    const winner = 'white';

    const lastMatchUpdated: Match = {
      ...lastMatch,
      winner,
    };

    const bracketsUpdated = updateBrackets(
      brackets as BracketsCategory,
      lastMatchUpdated,
    );
    const secondRound = bracketsUpdated.rounds[1];
    const lastMatchSecondRound
      = secondRound.winner.at(-1)!;

    expect(lastMatchSecondRound.blue!.id).toBe(white!.id);
  });

  it.each([
    [
      athletes.slice(0, 5),
    ],
    [
      athletes.slice(0, 6),
    ],
    [
      athletes.slice(0, 7),
    ],
    [
      athletes.slice(0, 8),
    ],
    [
      athletes.slice(0, 9),
    ],
    [
      athletes.slice(0, 11),
    ],
    [
      athletes.slice(0, 15),
    ],
    [
      athletes.slice(0, 16),
    ],
  ])('should set winner first match in second round', (athleteSlice) => {
    const brackets = createBrackets('test', athleteSlice, 0);

    const firstMatch = brackets.rounds[0].winner[0];
    const bracketsUpdatedFirst = updateBrackets(brackets as BracketsCategory, {
      ...firstMatch,
      winner: 'white',
    });

    const secondMatch = bracketsUpdatedFirst.rounds[1].winner[0];
    const { white } = secondMatch;
    const bracketsUpdated = updateBrackets(bracketsUpdatedFirst, {
      ...secondMatch,
      winner: 'white',
    });

    expect(bracketsUpdated.rounds[1].winner[0].white!.id).toBe(white!.id);
    expect(bracketsUpdated.rounds[2].winner[0].white!.id).toBe(white!.id);
  });

  it.each([
    [
      athletes.slice(0, 8),
    ],
    [
      athletes.slice(0, 16),
    ],
    [athletes],
  ])(
    'should set loser first match',
    (athleteSlice) => {
      const brackets = createBrackets('test', athleteSlice, 0);

      const firstMatch = brackets.rounds[0].winner[0];
      const { white } = firstMatch;
      const winner = 'blue';

      const firstMatchUpdated: Match = {
        ...firstMatch,
        winner,
      };

      const bracketsUpdated = updateBrackets(
        brackets as BracketsCategory,
        firstMatchUpdated,
      );

      expect(bracketsUpdated.rounds[1].loser[0].white!.id).toBe(white!.id);
    },
  );

  it.each([
    [
      athletes.slice(0, 8),
    ],
    [
      athletes.slice(0, 16),
    ],
    [athletes],
  ])(
    'should set loser second match',
    (athleteSlice) => {
      const brackets = createBrackets('test', athleteSlice, 0);

      const firstMatchWhite = brackets.rounds[0].winner[0];
      const firstMatchBlue = brackets.rounds[0].winner[1];
      const bracketsUpdatedFirstWhite = updateBrackets(
        brackets as BracketsCategory,
        {
          ...firstMatchWhite,
          winner: 'white',
        },
      );
      const bracketsUpdatedFirstBlue = updateBrackets(
        bracketsUpdatedFirstWhite,
        {
          ...firstMatchBlue,
          winner: 'white',
        },
      );

      const secondMatch = bracketsUpdatedFirstBlue.rounds[1].winner[0];
      const { blue, white } = secondMatch;
      const bracketsUpdated = updateBrackets(bracketsUpdatedFirstBlue, {
        ...secondMatch,
        winner: 'white',
      });

      const secondRoundUpdated = bracketsUpdated.rounds[1];
      const repechageMatch
        = secondRoundUpdated.repechage.at(-1)!;
      const repechageMatchInArray = bracketsUpdated.matches.find(
        match => match.id === repechageMatch.id,
      );

      expect(bracketsUpdated.rounds[2].winner[0].white!.id).toBe(white!.id);
      expect(repechageMatch.white!.id).toBe(blue!.id);
      expect(repechageMatchInArray!.white!.id).toBe(blue!.id);
    },
  );
});

describe('updateLoserBrackets', () => {
  it.each([
    [
      athletes.slice(0, 8),
    ],
    [
      athletes.slice(0, 16),
    ],
    [athletes],
  ])(
    'should send winner of loser round in repechage',
    (athleteSlice) => {
      const brackets = createBrackets('test', athleteSlice, 0);

      const firstMatchWhite = brackets.rounds[0].winner[0];
      const firstMatchBlue = brackets.rounds[0].winner[1];
      const bracketsUpdatedFirstWhite = updateBrackets(
        brackets as BracketsCategory,
        {
          ...firstMatchWhite,
          winner: 'white',
        },
      );
      const bracketsUpdatedFirstBlue = updateBrackets(
        bracketsUpdatedFirstWhite,
        {
          ...firstMatchBlue,
          winner: 'white',
        },
      );

      const white = firstMatchWhite.blue;
      const blue = firstMatchBlue.blue;
      const loserMatch = bracketsUpdatedFirstBlue.rounds[1].loser[0];
      const bracketsUpdated = updateBrackets(bracketsUpdatedFirstBlue, {
        ...loserMatch,
        winner: 'white',
      });

      const repechageInMatches = bracketsUpdated.matches.find(
        match => match.id === bracketsUpdated.rounds[1].repechage[0].id,
      );

      expect(loserMatch.white!.id).toBe(white!.id);
      expect(loserMatch.blue!.id).toBe(blue!.id);
      expect(bracketsUpdated.rounds[1].loser[0].winner).toBe('white');
      expect(bracketsUpdated.rounds[1].repechage[0].blue!.id).toBe(white!.id);
      expect(repechageInMatches?.blue?.id).toBe(white!.id);
    },
  );

  it.each([
    [
      athletes.slice(0, 16),
    ],
    [athletes],
  ])(
    'should send winner of repechage round in next round loser',
    (athleteSlice) => {
      const brackets = createBrackets('test', athleteSlice, 0);

      const firstMatchWhite = brackets.rounds[0].winner[0];
      const firstMatchBlue = brackets.rounds[0].winner[1];
      const bracketsUpdatedFirstWhite = updateBrackets(
        brackets as BracketsCategory,
        {
          ...firstMatchWhite,
          winner: 'white',
        },
      );
      const bracketsUpdatedFirstBlue = updateBrackets(
        bracketsUpdatedFirstWhite,
        {
          ...firstMatchBlue,
          winner: 'white',
        },
      );

      const loserMatch = bracketsUpdatedFirstBlue.rounds[1].loser[0];
      const bracketsUpdatedLoser = updateBrackets(bracketsUpdatedFirstBlue, {
        ...loserMatch,
        winner: 'white',
      });

      const repechageMatch = bracketsUpdatedLoser.rounds[1].repechage[0];
      const { blue } = repechageMatch;
      const bracketsUpdated = updateBrackets(bracketsUpdatedLoser, {
        ...repechageMatch,
        winner: 'blue',
      });

      expect(bracketsUpdated.rounds[2].loser[0].white!.id).toBe(blue!.id);
      expect(bracketsUpdated.rounds[1].loser[0].id).toBe(loserMatch.id);
    },
  );
});

describe('update bye', () => {
  it.each([
    [
      athletes.slice(0, 5),
    ],
    [
      athletes.slice(0, 9),
    ],
    [
      athletes.slice(0, 17),
    ],
  ])('should handle bye match in winner', (athleteSlice) => {
    const brackets = createBrackets('test', athleteSlice, 0);

    const firstMatch = brackets.rounds[0].winner[0];
    const { blue, white } = firstMatch;
    const winner = 'white';

    const firstMatchUpdated: Match = {
      ...firstMatch,
      winner,
    };

    expect(blue).toBeUndefined();

    const bracketsUpdated = updateBrackets(
      brackets as BracketsCategory,
      firstMatchUpdated,
    );

    expect(bracketsUpdated.rounds[1].winner[0].white!.id).toBe(white!.id);
    expect(bracketsUpdated.rounds[1].loser[0].blue).toBeUndefined();
  });

  it.each([
    [
      athletes.slice(0, 5),
    ],
    [
      athletes.slice(0, 9),
    ],
    [
      athletes.slice(0, 17),
    ],
  ])('should handle bye match in loser', (athleteSlice) => {
    const brackets = createBrackets('test', athleteSlice, 0);

    const firstMatch = brackets.rounds[0].winner[1];

    const bracketsFirstMatchUpdated = updateBrackets(
      brackets as BracketsCategory,
      {
        ...firstMatch,
        winner: 'blue',
      },
    );

    const loserMatch = bracketsFirstMatchUpdated.rounds[1].loser[0];

    const bracketsUpdated = updateBrackets(bracketsFirstMatchUpdated, {
      ...loserMatch,
      winner: 'blue',
    });

    const repechageMatch = bracketsUpdated.rounds[1].repechage[0];

    expect(repechageMatch.blue!.id).toBe(loserMatch.blue!.id);
  });

  it('should handle bye match in loser even if no match', () => {
    const brackets = createBrackets('test', athletes.slice(0, 5), 0);

    const firstMatch = brackets.rounds[0].winner[1];

    const bracketsFirstMatchUpdated = updateBrackets(
      brackets as BracketsCategory,
      {
        ...firstMatch,
        winner: 'blue',
      },
    );

    const loserMatch = bracketsFirstMatchUpdated.rounds[1].loser[1];

    const bracketsUpdated = updateBrackets(
      bracketsFirstMatchUpdated,
      loserMatch,
    );

    expect(bracketsUpdated.currentMatch).toBeDefined();
    expect(bracketsUpdated.currentMatch).toBe(brackets.rounds[1].winner[0].id);
  });
});

describe('currentMatch', () => {
  it.each([
    [
      athletes.slice(0, 4),
    ],
    [
      athletes.slice(0, 8),
    ],
    [
      athletes.slice(0, 5),
    ],
    [
      athletes.slice(0, 7),
    ],
    [
      athletes.slice(0, 16),
    ],
    [
      athletes.slice(0, 10),
    ],
    [
      athletes.slice(0, 14),
    ],
    [athletes],
    [
      athletes.slice(0, 19),
    ],
    [
      athletes.slice(0, 24),
    ],
  ])('should update currentMatch', (athleteSlice) => {
    const brackets = createBrackets('test', athleteSlice, 0);
    const firstMatch = brackets.matches.find(
      match => match.id === brackets.currentMatch,
    );

    if (!firstMatch) {
      expect.fail('currentMatch can\'t be undefined');
    }

    const bracketsUpdated = updateBrackets(brackets as BracketsCategory, {
      ...firstMatch,
      winner: 'white',
    });

    expect(bracketsUpdated.currentMatch).toBeDefined();
    expect(bracketsUpdated.currentMatch).toBe(brackets.matches[1].id);
  });

  it.each([
    [
      athletes.slice(0, 4),
    ],
    [
      athletes.slice(0, 8),
    ],
    [
      athletes.slice(0, 5),
    ],
    [
      athletes.slice(0, 7),
    ],
    [
      athletes.slice(0, 16),
    ],
    [
      athletes.slice(0, 10),
    ],
    [
      athletes.slice(0, 14),
    ],
    [athletes],
    [
      athletes.slice(0, 19),
    ],
    [
      athletes.slice(0, 24),
    ],
  ])('should not get currentMatch because is last', (athleteSlice) => {
    const brackets = createBrackets('test', athleteSlice, 0);
    const lastMatch = brackets.matches.at(-1)!;

    const currentMatch = getCurrentMatch(brackets.matches, lastMatch.id);

    expect(currentMatch).toBeNull();
  });
});

describe('repechage', () => {
  it('should have a props to show when is repechage match', () => {
    const brackets = createBrackets('test', athletes, 0);
    const secondRoundLoser = brackets.rounds[1].loser[0];
    const secondRoundWinner = brackets.rounds[1].winner[0];
    const secondRoundRepechage = brackets.rounds[1].repechage[0];

    expect(secondRoundLoser.isRepechage).toBeTruthy();
    expect(secondRoundRepechage.isRepechage).toBeTruthy();
    expect(secondRoundWinner.isRepechage).toBeUndefined();
  });
});

describe('same club', () => {
  afterEach(() => {
    vi.clearAllMocks();
    vi.resetAllMocks();
  });

  it('should not have 2 from the same club on first match', () => {
    // return always the first element in the array
    // eslint-disable-next-line no-restricted-globals -- spy
    vi.spyOn(global.Math, 'random').mockReturnValue(0.1);

    const athletesWithClub: Judoka[] = [
      { club: 'A', id: '1', name: '1' },
      { club: 'A', id: '2', name: '2' },
      { club: 'B', id: '3', name: '3' },
      { club: 'B', id: '4', name: '4' },
    ];

    const brackets = createBrackets('test', athletesWithClub, 0);
    const getAthlete = (athleteToFind: Match['white']) =>
      athletesWithClub.find(athlete => athlete.id === athleteToFind?.id);

    const [firstMatch, secondMatch] = brackets.matches;
    const firstMatchAthleteWhite = getAthlete(firstMatch.white);
    const firstMatchAthleteBlue = getAthlete(firstMatch.blue);
    const secondMatchAthleteWhite = getAthlete(secondMatch.white);
    const secondMatchAthleteBlue = getAthlete(secondMatch.blue);

    expect(firstMatchAthleteWhite!.club).not.toBe(firstMatchAthleteBlue!.club);
    expect(secondMatchAthleteWhite!.club).not.toBe(
      secondMatchAthleteBlue!.club,
    );
  });

  it('should handle brackets with all from the same club', () => {
    // return always the first element in the array
    // eslint-disable-next-line no-restricted-globals -- spy
    vi.spyOn(global.Math, 'random').mockReturnValue(0.1);

    const athletesWithClub: Judoka[] = [
      { club: 'A', id: '1', name: '1' },
      { club: 'A', id: '2', name: '2' },
      { club: 'A', id: '3', name: '3' },
      { club: 'A', id: '4', name: '4' },
    ];

    const brackets = createBrackets('test', athletesWithClub, 0);
    const getAthlete = (athleteToFind: Match['white']) =>
      athletesWithClub.find(athlete => athlete.id === athleteToFind?.id);

    const [firstMatch, secondMatch] = brackets.matches;
    const firstMatchAthleteWhite = getAthlete(firstMatch.white);
    const firstMatchAthleteBlue = getAthlete(firstMatch.blue);
    const secondMatchAthleteWhite = getAthlete(secondMatch.white);
    const secondMatchAthleteBlue = getAthlete(secondMatch.blue);

    expect(firstMatchAthleteWhite).toBeDefined();
    expect(firstMatchAthleteBlue).toBeDefined();
    expect(secondMatchAthleteWhite).toBeDefined();
    expect(secondMatchAthleteBlue).toBeDefined();
  });

  it('does not send excluded loser to repechage on Direct Hansoku-make expulsion', () => {
    const brackets = createBrackets('test', athletes.slice(0, 8), 2400);
    const firstMatch = brackets.rounds[0].winner[0];
    const updated = updateBrackets(brackets as BracketsCategory, {
      ...firstMatch,
      excludeLoser: true,
      winner: 'white',
      winReason: 'hansoku_make',
    });

    expect(updated.rounds[1].winner[0].white?.id).toBe(firstMatch.white?.id);
    expect(updated.rounds[1].loser[0].white).toBeUndefined();
  });

  it('advances neither athlete on Double Hansoku-make (winner: none)', () => {
    const brackets = createBrackets('test', athletes.slice(0, 8), 2400);
    const firstMatch = brackets.rounds[0].winner[0];
    const updated = updateBrackets(brackets as BracketsCategory, {
      ...firstMatch,
      winner: 'none',
      winReason: 'hansoku_make',
    });

    expect(updated.rounds[0].winner[0].winner).toBe('none');
    expect(updated.rounds[1].winner[0].white).toBeUndefined();
    expect(updated.rounds[1].loser[0].white).toBeUndefined();
  });
});

function advanceBracketsWithAutoBye(
  category: BracketsCategory,
  matchUpdated: Match,
): BracketsCategory {
  let updated = updateBrackets(category, matchUpdated);
  let guard = updated.matches.length;
  while (needSkipMatch(updated) && guard > 0) {
    const byeMatch = updated.matches.find(m => m.id === updated.currentMatch)!;
    updated = updateBrackets(updated, {
      ...byeMatch,
      winner: getByeWinner(byeMatch),
    });
    guard -= 1;
  }
  return updated;
}

describe('full tournament lifecycle', () => {
  it('runs a 6-athlete Full Repechage to 1 Gold, 1 Silver, 2 Bronzes, 2 Fifths', () => {
    const clubAthletes: Judoka[] = Array.from({ length: 6 }, (_, i) => ({
      club: `Club ${(i % 4) + 1}`,
      id: `ath-${i + 1}`,
      name: `Judoka ${i + 1}`,
    }));
    let category = {
      ...createBrackets('Brackets 6', clubAthletes, 2400, 'T1'),
      id: 'cat-b6',
    } as BracketsCategory;

    while (category.currentMatch) {
      const current = category.matches.find(m => m.id === category.currentMatch)!;
      const winner = !current.white || !current.blue
        ? getByeWinner(current)
        : 'white';
      const played: Match = {
        ...current,
        finalTime: 1200,
        goldenScore: false,
        white: current.white
          ? {
            ...current.white,
            ippon: winner === 'white'
              ? 1
              : 0,
          }
          : undefined,
        winner,
      };
      category = advanceBracketsWithAutoBye(category, played);
    }

    const ranking = getRanking(category);
    expect(ranking.filter(r => r.rank === 1)).toHaveLength(1);
    expect(ranking.filter(r => r.rank === 2)).toHaveLength(1);
    expect(ranking.filter(r => r.rank === 3)).toHaveLength(2);
    expect(ranking.filter(r => r.rank === 5)).toHaveLength(2);

    const totals = getClubRaking([category]).reduce(
      (acc, c) => ({
        bronze: acc.bronze + c.bronze,
        gold: acc.gold + c.gold,
        silver: acc.silver + c.silver,
      }),
      { bronze: 0, gold: 0, silver: 0 },
    );
    expect(totals).toStrictEqual({ bronze: 2, gold: 1, silver: 1 });
  });

  it('auto-resolves empty slots as Bye after exclusion or Double Hansoku-make', () => {
    let category = {
      ...createBrackets('Brackets 8 Special', athletes.slice(0, 8), 2400, 'T1'),
      id: 'cat-b8-special',
    } as BracketsCategory;

    const m0 = category.rounds[0].winner[0];
    category = advanceBracketsWithAutoBye(category, {
      ...m0,
      excludeLoser: true,
      finalTime: 1800,
      goldenScore: false,
      winner: 'white',
      winReason: 'hansoku_make',
    });

    const m1 = category.rounds[0].winner[1];
    category = advanceBracketsWithAutoBye(category, {
      ...m1,
      finalTime: 1500,
      goldenScore: false,
      winner: 'none',
      winReason: 'hansoku_make',
    });

    const m2 = category.rounds[0].winner[2];
    category = advanceBracketsWithAutoBye(category, {
      ...m2,
      finalTime: 1200,
      goldenScore: false,
      winner: 'white',
    });
    const m3 = category.rounds[0].winner[3];
    category = advanceBracketsWithAutoBye(category, {
      ...m3,
      finalTime: 1200,
      goldenScore: false,
      winner: 'white',
    });

    expect(category.rounds[1].loser[0].white).toBeUndefined();
    expect(category.rounds[1].loser[0].blue).toBeUndefined();
    expect(category.rounds[1].loser[0].winner).toBe('none');

    expect(category.rounds[1].winner[0].white?.id).toBe(m0.white?.id);
    expect(category.rounds[1].winner[0].blue).toBeUndefined();
  });

  it('awards 2nd to both on Final Double HM and 5th to both on Bronze Double HM', () => {
    const clubAthletes: Judoka[] = Array.from({ length: 6 }, (_, i) => ({
      club: `Club ${i + 1}`,
      id: `ath-${i + 1}`,
      name: `Judoka ${i + 1}`,
    }));
    let category = {
      ...createBrackets('Brackets 6 Double HM', clubAthletes, 2400, 'T1'),
      id: 'cat-b6-dhm',
    } as BracketsCategory;

    const goldFinalId = category.matches.at(-1)!.id;
    const firstBronzeId = category.matches.at(-2)!.id;

    while (category.currentMatch) {
      const current = category.matches.find(m => m.id === category.currentMatch)!;
      if (current.id === goldFinalId || current.id === firstBronzeId) {
        category = advanceBracketsWithAutoBye(category, {
          ...current,
          finalTime: 600,
          goldenScore: false,
          winner: 'none',
          winReason: 'hansoku_make',
        });
        continue;
      }
      const winner = !current.white || !current.blue
        ? getByeWinner(current)
        : 'white';
      category = advanceBracketsWithAutoBye(category, {
        ...current,
        finalTime: 1200,
        goldenScore: false,
        winner,
      });
    }

    const ranking = getRanking(category);
    expect(ranking.filter(r => r.rank === 1)).toHaveLength(0);
    expect(ranking.filter(r => r.rank === 2)).toHaveLength(2);
    expect(ranking.filter(r => r.rank === 3)).toHaveLength(1);
    expect(ranking.filter(r => r.rank === 5)).toHaveLength(3);

    const totals = getClubRaking([category]).reduce(
      (acc, c) => ({
        bronze: acc.bronze + c.bronze,
        gold: acc.gold + c.gold,
        silver: acc.silver + c.silver,
      }),
      { bronze: 0, gold: 0, silver: 0 },
    );
    expect(totals).toStrictEqual({ bronze: 1, gold: 0, silver: 2 });
  });
});
