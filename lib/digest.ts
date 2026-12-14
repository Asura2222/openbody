import {
  daysSince,
  formatDay,
  formatMinutes,
  mean,
  recentDays,
} from "./format";
import type { DailyMetric, Snapshot } from "./types";

export type DigestStat = {
  label: string;
  value: string;
  unit?: string;
  note: string;
  href: string;
};

export type DigestPoint = {
  title: string;
  why: string;
};

export type DigestMetric = {
  label: string;
  value: string;
  href: string;
};

export type DigestMetricGroup = {
  title: string;
  items: DigestMetric[];
};

export type DailyDigest = {
  day: string;
  dayLabel: string;
  isStale: boolean;
  staleDays: number;
  readMinutes: number;
  headline: string;
  dek: string;
  stats: DigestStat[];
  summary: string[];
  actions: DigestPoint[];
  food: string[];
  precautions: string[];
  metricGroups: DigestMetricGroup[];
  prompt: string;
};

function num(value: number | null): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function signed(value: number, unit = ""): string {
  const rounded = Math.round(value);
  const sign = rounded > 0 ? "+" : "";
  return `${sign}${rounded}${unit}`;
}

function deltaNote(
  value: number | null,
  average: number | null,
  unit: string,
  label = "14-day average",
): string {
  if (value === null) return "No reading";
  if (average === null) return label;
  const difference = Math.round(value - average);
  if (difference === 0) return `In line with ${label.toLowerCase()}`;
  return `${signed(difference, unit)} vs ${label.toLowerCase()}`;
}

export function buildDigest(snapshot: Snapshot): DailyDigest | null {
  const recent = recentDays(snapshot.daily, 14);
  const latest: DailyMetric | undefined = recent.at(-1);
  if (!latest) return null;

  const latestSleep = snapshot.sleep.at(-1);
  const score = num(latest.recovery);
  const sleep = num(latest.sleepTotalMin);
  const need = num(latest.sleepNeedMin);
  const efficiency = num(latest.sleepEfficiency);
  const hrv = num(latest.hrv);
  const rhr = num(latest.rhr);
  const strain = num(latest.strain);
  const stress = latest.stress;
  const resilience = latest.resilience;

  const hrvAverage = mean(recent.map((row) => row.hrv));
  const rhrAverage = mean(recent.map((row) => row.rhr));
  const strainAverage = mean(recent.map((row) => row.strain));
  const sleepPercent =
    sleep !== null && need !== null && need > 0
      ? Math.round((sleep / need) * 100)
      : null;
  const staleDays = daysSince(latest.day);
  const isStale = snapshot.freshness.stale || staleDays > 2;
  const dayLabel = formatDay(latest.day, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const band: "high" | "mid" | "low" | "unknown" =
    score === null ? "unknown" : score >= 67 ? "high" : score >= 34 ? "mid" : "low";

  const headline =
    band === "high"
      ? strain !== null && strainAverage !== null && strain < strainAverage
        ? "A strong recovery day. Keep the load moderate."
        : "A strong recovery day. Use it well."
      : band === "mid"
        ? "A middle day. Let the data set the pace."
        : band === "low"
          ? "A lower recovery day. Protect the basics."
          : "A quiet data day. Read what is here.";

  const sleepSentence =
    sleep !== null
      ? `You slept ${formatMinutes(sleep)}${
          sleepPercent !== null
            ? `, ${sleepPercent}% of your ${formatMinutes(need)} need`
            : ""
        }${efficiency !== null ? ` at ${Math.round(efficiency)}% efficiency` : ""}.`
      : "";
  const heartSentence =
    hrv !== null
      ? `HRV is ${Math.round(hrv)} ms${
          hrvAverage !== null
            ? `, ${Math.abs(Math.round(hrv - hrvAverage))} ms ${
                hrv >= hrvAverage ? "above" : "below"
              } your 14-day average`
            : ""
        }.`
      : rhr !== null
        ? `Resting heart rate is ${Math.round(rhr)} bpm.`
        : "";
  const loadSentence =
    strain !== null
      ? `Strain is ${strain.toFixed(1)}/21${
          strainAverage !== null
            ? `, against a 14-day average of ${strainAverage.toFixed(1)}`
            : ""
        }.`
      : "";
  const dek = [sleepSentence, heartSentence, loadSentence]
    .filter(Boolean)
    .join(" ");

  const stats: DigestStat[] = [];
  if (score !== null) {
    stats.push({
      label: "Readiness",
      value: `${Math.round(score)}`,
      unit: "/100",
      note:
        band === "high"
          ? "Above the normal-day line"
          : band === "mid"
            ? "In the middle band"
            : "Below the normal-day line",
      href: "/metrics/readiness",
    });
  }
  if (sleep !== null) {
    stats.push({
      label: "Sleep",
      value: formatMinutes(sleep),
      note:
        sleepPercent !== null
          ? `${sleepPercent}% of your need`
          : efficiency !== null
            ? `${Math.round(efficiency)}% efficiency`
            : "Time asleep",
      href: "/metrics/sleep",
    });
  }
  if (hrv !== null) {
    stats.push({
      label: "HRV",
      value: `${Math.round(hrv)}`,
      unit: "ms",
      note: deltaNote(hrv, hrvAverage, " ms"),
      href: "/metrics/hrv",
    });
  }
  if (rhr !== null) {
    stats.push({
      label: "Resting HR",
      value: `${Math.round(rhr)}`,
      unit: "bpm",
      note: deltaNote(rhr, rhrAverage, " bpm", "your normal"),
      href: "/metrics/heart-rate",
    });
  }
  if (strain !== null) {
    stats.push({
      label: "Strain",
      value: strain.toFixed(1),
      unit: "/21",
      note:
        strainAverage !== null
          ? `14-day average ${strainAverage.toFixed(1)}`
          : "Daily load",
      href: "/metrics/strain",
    });
  }

  const summary: string[] = [];
  if (score !== null) {
    summary.push(
      `Readiness is ${Math.round(score)}/100. ${
        band === "high"
          ? "That is above the line where a normal day is reasonable."
          : band === "mid"
            ? "That is a middle-of-the-road recovery signal."
            : "That is below the line where a lighter day is reasonable."
      }`,
    );
  }
  if (sleep !== null) {
    summary.push(
      `${formatMinutes(sleep)} asleep${
        sleepPercent !== null ? `, ${sleepPercent}% of your ${formatMinutes(need)} need` : ""
      }${efficiency !== null ? `, at ${Math.round(efficiency)}% efficiency` : ""}.`,
    );
  }
  if (hrv !== null || rhr !== null) {
    const heart: string[] = [];
    if (hrv !== null) {
      heart.push(
        `HRV ${Math.round(hrv)} ms${
          hrvAverage !== null
            ? ` (${signed(hrv - hrvAverage, " ms")} vs your 14-day average)`
            : ""
        }`,
      );
    }
    if (rhr !== null) {
      heart.push(
        `resting HR ${Math.round(rhr)} bpm${
          rhrAverage !== null
            ? ` (${signed(rhr - rhrAverage, " bpm")} vs your normal)`
            : ""
        }`,
      );
    }
    summary.push(`${heart.join(" · ")}.`);
  }
  if (strain !== null) {
    summary.push(
      `Strain ${strain.toFixed(1)}/21${
        strainAverage !== null
          ? ` — ${strain < strainAverage ? "below" : "above"} your 14-day average of ${strainAverage.toFixed(1)}`
          : ""
      }.`,
    );
  }
  if (stress !== null) {
    summary.push(
      `Reported stress is ${stress}.${
        resilience === null
          ? " There is no resilience reading in this sync, so the digest does not guess one."
          : ` Resilience is ${resilience}.`
      }`,
    );
  }

  const actions: DigestPoint[] = [];
  if (band === "low") {
    actions.push({
      title: "Make today the easier version of the plan.",
      why: "A lower readiness signal is a reason to reduce load, not to test it. Keep the session short and leave something in reserve.",
    });
  } else if (band === "high") {
    actions.push({
      title:
        strain !== null && strainAverage !== null && strain < strainAverage
          ? "Take the normal session, not a hero session."
          : "Use the green light, with a ceiling.",
      why:
        strain !== null && strainAverage !== null && strain < strainAverage
          ? "Recovery is high and recent load is low. A normal session keeps the week balanced; a second hard one would not add much."
          : "Recovery is strong, but the digest only sees summaries. Pick one quality session and stop before you empty the tank.",
    });
  } else {
    actions.push({
      title: "Keep the load moderate and check in at the warm-up.",
      why: "The recovery signal is mixed. Let the first ten minutes decide whether this is a normal or an easy day.",
    });
  }

  if (stress === "high") {
    actions.push({
      title: "Put a real pause between work and the evening.",
      why: "Reported stress is high. Ten minutes without a screen before dinner is a small, low-risk downshift.",
    });
  } else {
    actions.push({
      title: "Get outside before noon.",
      why: "Morning light and an easy walk are low-cost ways to support energy now and sleep later.",
    });
  }

  if (sleepPercent !== null && sleepPercent < 95) {
    actions.push({
      title: "Protect an earlier bedtime tonight.",
      why: `Sleep came in at ${sleepPercent}% of your need. Aim for 20–30 extra minutes rather than trying to fix the whole week at once.`,
    });
  } else if (sleep !== null) {
    actions.push({
      title: "Keep your bedtime steady.",
      why: "Sleep is close to your need. The useful move is consistency, not a bigger catch-up.",
    });
  } else {
    actions.push({
      title: "Set a simple wind-down alarm.",
      why: "There is no sleep total in this sync. A fixed wind-down cue is still a reasonable default.",
    });
  }

  const food = [
    "Build breakfast around protein and fibre — eggs, yoghurt, beans, or tofu with fruit or oats. A steady start is easier than catching up later.",
    "Add one bright produce serving to lunch and dinner. Frozen counts; the point is the habit, not the shopping.",
    "Keep water visible and use caffeine before noon if tonight's sleep is the priority.",
  ];

  const precautions: string[] = [];
  if (isStale) {
    precautions.push(
      `This digest is built from ${dayLabel}, ${staleDays} ${staleDays === 1 ? "day" : "days"} ago. Treat it as a preview of the format, not a picture of today.`,
    );
  }
  precautions.push(
    "A strap reads signals, not symptoms. If you feel unwell, your symptoms outrank the score.",
  );
  precautions.push(
    "This is general wellness information, not medical advice. Do not change medication, treatment, or a clinician's plan based on it.",
  );

  const metricGroups: DigestMetricGroup[] = [];
  const recoveryItems: DigestMetric[] = [];
  const add = (
    group: DigestMetric[],
    label: string,
    value: string | null,
    href: string,
  ) => {
    if (value !== null) group.push({ label, value, href });
  };

  add(recoveryItems, "Readiness", score !== null ? `${Math.round(score)}/100` : null, "/metrics/readiness");
  add(
    recoveryItems,
    "HRV",
    hrv !== null ? `${Math.round(hrv)} ms` : null,
    "/metrics/hrv",
  );
  add(
    recoveryItems,
    "Resting HR",
    rhr !== null ? `${Math.round(rhr)} bpm` : null,
    "/metrics/heart-rate",
  );
  add(
    recoveryItems,
    "Respiratory",
    latest.respRate !== null ? `${latest.respRate.toFixed(1)} br/min` : null,
    "/metrics/respiratory",
  );
  add(
    recoveryItems,
    "Blood oxygen",
    latest.spo2 !== null ? `${latest.spo2.toFixed(1)}%` : null,
    "/metrics/spo2",
  );
  add(
    recoveryItems,
    "Skin temp Δ",
    latest.skinTemp !== null
      ? `${latest.skinTemp >= 0 ? "+" : ""}${latest.skinTemp.toFixed(1)} °C`
      : null,
    "/metrics/skin-temp",
  );
  add(recoveryItems, "Stress", stress, "/metrics/stress");
  add(recoveryItems, "Resilience", resilience, "/metrics/resilience");

  const sleepItems: DigestMetric[] = [];
  add(sleepItems, "Total sleep", sleep !== null ? formatMinutes(sleep) : null, "/metrics/sleep");
  add(
    sleepItems,
    "Sleep need",
    need !== null ? formatMinutes(need) : null,
    "/metrics/sleep",
  );
  add(
    sleepItems,
    "Efficiency",
    efficiency !== null ? `${Math.round(efficiency)}%` : null,
    "/metrics/sleep",
  );
  add(
    sleepItems,
    "Deep",
    latestSleep ? formatMinutes(latestSleep.deepMin) : null,
    "/metrics/sleep",
  );
  add(
    sleepItems,
    "REM",
    latestSleep ? formatMinutes(latestSleep.remMin) : null,
    "/metrics/sleep",
  );
  add(
    sleepItems,
    "Light",
    latestSleep ? formatMinutes(latestSleep.lightMin) : null,
    "/metrics/sleep",
  );
  add(
    sleepItems,
    "Awake",
    latestSleep ? formatMinutes(latestSleep.awakeMin) : null,
    "/metrics/sleep",
  );

  const loadItems: DigestMetric[] = [];
  add(loadItems, "Strain", strain !== null ? `${strain.toFixed(1)}/21` : null, "/metrics/strain");
  add(
    loadItems,
    "Steps",
    latest.steps !== null ? `${Math.round(latest.steps).toLocaleString()} steps` : null,
    "/metrics/steps",
  );
  add(
    loadItems,
    "Energy (est.)",
    latest.activeKcal !== null
      ? `${Math.round(latest.activeKcal).toLocaleString()} kcal`
      : null,
    "/metrics/calories",
  );
  add(
    loadItems,
    "Workouts",
    snapshot.workouts.length > 0
      ? `${snapshot.workouts.length} synced`
      : null,
    "/metrics/strain",
  );

  if (recoveryItems.length > 0) {
    metricGroups.push({ title: "Recovery", items: recoveryItems });
  }
  if (sleepItems.length > 0) {
    metricGroups.push({ title: "Sleep", items: sleepItems });
  }
  if (loadItems.length > 0) {
    metricGroups.push({ title: "Load", items: loadItems });
  }

  return {
    day: latest.day,
    dayLabel,
    isStale,
    staleDays,
    readMinutes: 2,
    headline,
    dek,
    stats,
    summary,
    actions,
    food,
    precautions,
    metricGroups,
    prompt: `Read my daily digest for ${dayLabel}. It says: ${headline} Give me one practical adjustment for today, and tell me which numbers you used. Do not diagnose or prescribe.`,
  };
}
