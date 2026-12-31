import type { Judoka } from '#types/judoka.type';

export function removeJudoka<T extends Judoka | undefined>(
  remaining: T[],
  picked: Judoka | undefined,
): T[] {
  if (!picked) {
    const undefinedSlots = remaining.filter(judoka => judoka === undefined);
    const definedJudoka = remaining.filter(judoka => judoka !== undefined);
    undefinedSlots.pop();
    return [
      ...definedJudoka,
      ...undefinedSlots,
    ];
  }

  return remaining.filter(judoka => judoka?.id !== picked.id);
}
