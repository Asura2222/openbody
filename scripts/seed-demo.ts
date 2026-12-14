import { mockSnapshot } from "../lib/mock-data";
import { writeSnapshot } from "../lib/store";

await writeSnapshot(mockSnapshot());
console.log("Seeded .data/boop.json with demo data.");
