import fs from "node:fs";
import path from "node:path";

export class FileManager {
  private readonly folderPath: string;

  constructor(folderName = "inputs") {
    this.folderPath = path.join(process.cwd(), folderName);
  }

  readFromFile(fileName: string): string {
    const filePath = path.join(this.folderPath, fileName);

    try {
      return fs.readFileSync(filePath, "utf-8").replace(/\r?\n$/, "");
    } catch (error) {
      throw new Error(`Failed to read file at ${filePath}`, { cause: error });
    }
  }

  readLines(fileName: string): string[] {
    const content = this.readFromFile(fileName);
    return content === "" ? [] : content.split(/\r?\n/);
  }

  parseNumbers(lines: string[]): number[] {
    return lines
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .map((line) => {
        const num = Number(line);
        if (Number.isNaN(num)) {
          throw new Error(`Invalid number encountered: "${line}"`);
        }
        return num;
      });
  }
}
