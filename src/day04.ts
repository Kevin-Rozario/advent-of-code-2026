import fs from "node:fs";
import path from "node:path";

class PerilousPier {
  private readonly filePath: string;
  private readonly barcodes: string[];

  private readFile(): string[] {
    try {
      const content = fs.readFileSync(this.filePath, "utf-8").trim();
      if (!content) return [];
      return content
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0);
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

    this.barcodes = data;
  }

  private getMinInstructionsFast(barcode: string): number {
    const n = barcode.length;
    const colorMap: Record<string, number> = {
      r: 0,
      o: 1,
      y: 2,
      g: 3,
      b: 4,
      v: 5,
    };
    const masks: bigint[] = [0n, 0n, 0n, 0n, 0n, 0n];
    let allKnownMask = 0n;

    for (let i = 0; i < n; i++) {
      const char = barcode[i];
      if (!char || char === "?") continue;

      const colorIdx = colorMap[char];
      if (colorIdx !== undefined && masks[colorIdx] !== undefined) {
        const bit = 1n << BigInt(i);
        masks[colorIdx] |= bit;
        allKnownMask |= bit;
      }
    }

    for (let p = 1; p <= n; p++) {
      const shift = BigInt(p);
      let hasConflict = false;

      for (const mask of masks) {
        if (mask === 0n) continue;
        const otherColorsMask = allKnownMask ^ mask;

        if (((mask >> shift) & otherColorsMask) !== 0n) {
          hasConflict = true;
          break;
        }
      }

      if (!hasConflict) {
        return p;
      }
    }

    return n;
  }

  executePartOne(): number {
    return this.barcodes.reduce(
      (total, barcode) => total + this.getMinInstructionsFast(barcode),
      0,
    );
  }

  executePartTwo(): number {
    return this.getMinInstructionsFast(this.barcodes.join(""));
  }
}

const pier = new PerilousPier("day04.txt");
console.log("Part One:", pier.executePartOne());
console.log("Part Two:", pier.executePartTwo());
