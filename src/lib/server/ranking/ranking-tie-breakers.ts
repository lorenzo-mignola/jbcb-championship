import { ascend, descend, eqBy, groupWith, sort } from 'ramda';

export interface AthleteStanding {
  evaluationPoint: number;
  id: string;
  matchPoint: number;
  opponentWin: string[];
  remainingTimeInWin: number;
  shido: number;
}

export function groupByKey<T>(
  items: T[],
  getKey: (item: T) => number,
  direction: 'asc' | 'desc',
): T[][] {
  const comparator = direction === 'desc'
    ? descend(getKey)
    : ascend(getKey);

  return groupWith(eqBy(getKey), sort(comparator, items));
}

function partitionByDirectComparison(group: AthleteStanding[]): AthleteStanding[][] {
  if (group.length !== 2) {
    return [group];
  }

  const ids = new Set(group.map(a => a.id));
  const headToHeadWins = (athlete: AthleteStanding) =>
    athlete.opponentWin.filter(opponentId => ids.has(opponentId)).length;

  const partitioned = groupByKey(group, headToHeadWins, 'desc');
  return partitioned.length > 1
    ? partitioned
    : [group];
}

export function resolveTieGroup(group: AthleteStanding[]): AthleteStanding[][] {
  if (group.length <= 1) {
    return [group];
  }

  // 3. Direct comparison (resolves 2-way ties and non-cyclic multi-way ties)
  const byDirect = partitionByDirectComparison(group);
  if (byDirect.length > 1) {
    return byDirect.flatMap(subGroup => resolveTieGroup(subGroup));
  }

  // 4. Lowest accumulated Shido
  const byShido = groupByKey(group, a => a.shido, 'asc');
  if (byShido.length > 1) {
    return byShido.flatMap(subGroup => resolveTieGroup(subGroup));
  }

  // 5. Shortest total winning contest time (equivalent to highest remainingTimeInWin)
  const byTime = groupByKey(group, a => a.remainingTimeInWin, 'desc');
  if (byTime.length > 1) {
    return byTime.flatMap(subGroup => resolveTieGroup(subGroup));
  }

  // Unresolved tie after all IJF Sec. 2.5.5.1 criteria -> equal placing (ex-aequo)
  return [group];
}
