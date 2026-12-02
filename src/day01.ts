import fs from "node:fs";
import path from "node:path";

class DustyShed {
  private readonly folderPath: string;
  private readonly numbers: number[];

  private readFile(fileName: string): number[] {
    const filePath = path.join(this.folderPath, fileName);

    try {
      const content = fs.readFileSync(filePath, "utf-8").replace(/\r?\n$/, "");
      if (!content) return [];

      return content
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .map((line) => {
          const num = Number(line);
          if (Number.isNaN(num)) {
            throw new Error(`Invalid number encountered: "${line}"`);
          }
          return num;
        });
    } catch (error) {
      throw new Error(`Failed to read file at ${filePath}`, { cause: error });
    }
  }

  private getSortedEntries(): [number, number][] {
    const frequencyCount = new Map<number, number>();

    for (const num of this.numbers) {
      frequencyCount.set(num, (frequencyCount.get(num) ?? 0) + 1);
    }

    return [...frequencyCount.entries()].sort((a, b) => b[1] - a[1]);
  }

  constructor(inputFileName: string, folderName = "inputs") {
    this.folderPath = path.join(process.cwd(), folderName);
    this.numbers = this.readFile(inputFileName);
  }

  executePartOne(): number {
    return this.getSortedEntries()
      .slice(0, 3)
      .reduce((acc, [num]) => acc * num, 1);
  }

  executePartTwo(): number {
    return this.getSortedEntries()
      .slice(-3)
      .reduce((acc, [num]) => acc * num, 1);
  }
}

const shed = new DustyShed("day01.txt");
console.log("Part One:", shed.executePartOne());
console.log("Part Two:", shed.executePartTwo());
