import { mockSnapshot } from "../lib/mock-data";
import { mergeSnapshot } from "../lib/store";

const snapshot = mockSnapshot();
const result = await mergeSnapshot({
  daily: snapshot.daily,
  sleep: snapshot.sleep,
  workouts: snapshot.workouts,
  timezone: snapshot.timezone,
});

console.log("Seeded Convex with demo data.", result.inserted);
