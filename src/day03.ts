import fs from "node:fs";
import path from "node:path";

interface ForestMap {
  readonly data: readonly string[][];
  readonly size: number;
}

class FoggyForest {
  private readonly filePath: string;
  private readonly forestMap: ForestMap;

  private readFile(): string[][] {
    try {
      const content = fs.readFileSync(this.filePath, "utf-8").trim();
      if (!content) return [];
      return content.split("\n").map((line) => line.trim().split(""));
    } catch (error) {
      throw new Error(`Failed to read file at ${this.filePath}`, {
        cause: error,
      });
    }
  }

  constructor(inputFileName: string, folderName = "inputs") {
    this.filePath = path.join(process.cwd(), folderName, inputFileName);
    const data = this.readFile();

    if (data.length === 0) {
      throw new Error("File is empty");
    }

    this.forestMap = {
      data,
      size: data.length,
    };
  }

  executePartOne(): number {
    const { data, size } = this.forestMap;
    let totalSquares = 0;

    for (let i = 0; i < size - 1; i++) {
      for (let j = 0; j < size - 1; j++) {
        if (data[i]?.[j] !== "#") continue;

        const maxK = size - Math.max(i, j);
        for (let k = 1; k < maxK; k++) {
          if (
            data[i]?.[j + k] === "#" &&
            data[i + k]?.[j] === "#" &&
            data[i + k]?.[j + k] === "#"
          ) {
            totalSquares++;
          }
        }
      }
    }

    return totalSquares;
  }

  executePartTwo(): number {
    const { data, size } = this.forestMap;
    let totalSquares = 0;

    for (let i = 0; i < size - 1; i++) {
      for (let j = 0; j < size - 1; j++) {
        const maxK = size - Math.max(i, j);

        for (let k = 1; k < maxK; k++) {
          for (let d = 0; d < k; d++) {
            if (
              data[i]?.[j + d] === "#" &&
              data[i + d]?.[j + k] === "#" &&
              data[i + k]?.[j + k - d] === "#" &&
              data[i + k - d]?.[j] === "#"
            ) {
              totalSquares++;
            }
          }
        }
      }
    }

    return totalSquares;
  }
}

const forest = new FoggyForest("day03.txt");
console.log("Squares without rotation:", forest.executePartOne());
console.log("Squares with rotation:", forest.executePartTwo());
