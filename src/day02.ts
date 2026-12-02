import fs from "node:fs";
import path from "node:path";

class FulminatingFarm {
  private readonly folderPath: string;
  private readonly waypoints: string[];
  private readonly program: string[];

  private readFile(fileName: string): string[] {
    const filePath = path.join(this.folderPath, fileName);
    try {
      const content = fs.readFileSync(filePath, "utf-8").trim();
      if (!content) return [];
      return content.split("");
    } catch (error) {
      throw new Error(`Failed to read file at ${filePath}`, { cause: error });
    }
  }

  constructor(waypoints: string, inputFileName: string, folderName = "inputs") {
    this.folderPath = path.join(process.cwd(), folderName);
    this.waypoints = waypoints.split("");
    this.program = this.readFile(inputFileName);
  }

  executePartOne(): number {
    const n = this.waypoints.length;
    let currentIndex = 0;
    let totalDistance = 0;

    for (const instruction of this.program) {
      const waypointIndex = this.waypoints.indexOf(instruction);
      if (waypointIndex === -1) {
        throw new Error(`Instruction ${instruction} not found in waypoints`);
      }

      const rawDistance = (((waypointIndex - currentIndex) % n) + n) % n;
      const distance = rawDistance === 0 ? n : rawDistance;
      totalDistance += distance;
      currentIndex = waypointIndex;
    }

    return totalDistance;
  }

  executePartTwo(): number {
    const n = this.waypoints.length;

    // Count frequencies in an array indexed by waypoint position
    const counts = new Array<number>(n).fill(0);
    for (const instruction of this.program) {
      const idx = this.waypoints.indexOf(instruction);
      if (idx === -1) {
        throw new Error(`Instruction ${instruction} not found in waypoints`);
      }
      counts[idx] = (counts[idx] ?? 0) + 1;
    }

    let currentIndex = 0;
    let totalDistance = 0;

    // Check waypoints in descending order of distance from currentIndex:
    //    offset = 0 (distance n), offset = 1 (distance n - 1), ..., offset = n - 1 (distance 1)
    for (let offset = 0; offset < n; offset++) {
      const candidateIndex = (currentIndex - offset + n) % n;
      const count = counts[candidateIndex] ?? 0;

      if (count > 0) {
        // First step covers the jump distance (n - offset);
        // the remaining (count - 1) copies stay in place for distance n each.
        const jumpDistance = n - offset;
        totalDistance += jumpDistance + (count - 1) * n;

        // Robot is now at candidateIndex, so reset offset to search from here next
        currentIndex = candidateIndex;
        counts[candidateIndex] = 0;
        offset = 0;
      }
    }

    return totalDistance;
  }
}

const farm = new FulminatingFarm("roygbv", "day02.txt");
console.log("Part One:", farm.executePartOne());
console.log("Part Two: ", farm.executePartTwo());
