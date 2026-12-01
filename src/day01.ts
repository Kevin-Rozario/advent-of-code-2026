import { FileManager } from "./utils.ts";

class DustyShed {
  private readonly numbers: number[];

  constructor(fileName: string) {
    const fm = new FileManager();
    this.numbers = fm.parseNumbers(fm.readLines(fileName));
  }

  execute(): Map<number, number> {
    const frequencyCount = new Map<number, number>();

    for (const num of this.numbers) {
      frequencyCount.set(num, (frequencyCount.get(num) ?? 0) + 1);
    }

    const sortedEntries = [...frequencyCount.entries()].sort(
      (a, b) => b[1] - a[1],
    );

    const top3Product = sortedEntries
      .slice(0, 3)
      .reduce((acc, [num]) => acc * num, 1);

    const bottom3Product = sortedEntries
      .slice(-3)
      .reduce((acc, [num]) => acc * num, 1);

    console.log({ top3Product, bottom3Product });
    return new Map(sortedEntries);
  }
}

new DustyShed("day01.txt").execute();
