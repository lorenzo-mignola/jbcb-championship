export function getRandomElement<T>(array: T[]): T | undefined {
  return array.length !== 0
    ? array[Math.floor(Math.random() * array.length)]
    : undefined;
}

export function shuffleArray<T>(originalArray: T[]): T[] {
  const array = [...originalArray];
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}
