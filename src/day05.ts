import fs from "node:fs";
import path from "node:path";

type ButtonAction = (current: bigint) => bigint;

class RhythmicFactory {
  private readonly filePath: string;
  private readonly buttons: ButtonAction[];

  private readFile(): string {
    try {
      return fs.readFileSync(this.filePath, "utf-8").trim();
    } catch (error) {
      throw new Error(`Failed to read file at ${this.filePath}`, {
        cause: error,
      });
    }
  }

  constructor(inputFileName: string, folderName = "inputs") {
    this.filePath = path.join(process.cwd(), folderName, inputFileName);
    const content = this.readFile();

    if (!content) {
      throw new Error("File is empty");
    }

    this.buttons = this.parseButtons(content);
  }

  private parseButtons(content: string): ButtonAction[] {
    const matches = content.match(/\[([^\]]+)\]/g);
    if (!matches) {
      throw new Error("No buttons found in input");
    }

    return matches.map((token) => {
      const label = token.slice(1, -1).trim();

      if (label === "oct") {
        return (val: bigint) => BigInt(val.toString(8));
      }

      if (label === "bksp") {
        return (val: bigint) => val / 10n;
      }

      if (label.startsWith("*")) {
        const multiplier = BigInt(label.slice(1));
        return (val: bigint) => val * multiplier;
      }

      if (label.startsWith("/")) {
        const divisor = BigInt(label.slice(1));
        return (val: bigint) => val / divisor;
      }

      if (label.includes("->")) {
        const [from = "", to = ""] = label.split("->");
        return (val: bigint) => {
          const replaced = val.toString(10).replaceAll(from, to);
          return replaced.length === 0 ? 0n : BigInt(replaced);
        };
      }

      return (val: bigint) => {
        if (val === 0n) return BigInt(label);
        return BigInt(`${val.toString(10)}${label}`);
      };
    });
  }

  private getReachableNumbers(
    maxPresses = Infinity,
    maxValue?: bigint,
  ): Set<bigint> {
    const visited = new Set<bigint>([0n]);
    let frontier: bigint[] = [0n];
    let steps = 0;

    while (frontier.length > 0 && steps < maxPresses) {
      const nextFrontier: bigint[] = [];

      for (const current of frontier) {
        for (const pressButton of this.buttons) {
          const nextVal = pressButton(current);

          // In Part Two, values exceeding 4 digits (> 9999) do nothing
          if (maxValue !== undefined && nextVal > maxValue) {
            continue;
          }

          if (!visited.has(nextVal)) {
            visited.add(nextVal);
            nextFrontier.push(nextVal);
          }
        }
      }

      frontier = nextFrontier;
      steps++;
    }

    return visited;
  }

  private sumSet(values: Set<bigint>): bigint {
    let total = 0n;
    for (const num of values) {
      total += num;
    }
    return total;
  }

  executePartOne(): bigint {
    return this.sumSet(this.getReachableNumbers(3));
  }

  executePartTwo(): bigint {
    return this.sumSet(this.getReachableNumbers(Infinity, 9999n));
  }
}

const factory = new RhythmicFactory("day05.txt");
console.log("Part One:", factory.executePartOne().toString());
console.log("Part Two:", factory.executePartTwo().toString());
