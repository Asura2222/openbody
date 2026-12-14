"use client";

import { useEffect, useState } from "react";

import { Icon, type IconName } from "@/components/icons";
import { cn } from "@/lib/cn";

export type ThemePreference = "system" | "light" | "dark";

const STORAGE_KEY = "openbody-theme";

const choices: Array<{
  value: ThemePreference;
  label: string;
  hint: string;
  icon: IconName;
}> = [
  { value: "system", label: "System", hint: "Match this Mac", icon: "monitor" },
  { value: "light", label: "Light", hint: "Cream and daylight", icon: "sun" },
  { value: "dark", label: "Dark", hint: "Low light, low glare", icon: "moon" },
];

function systemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyTheme(preference: ThemePreference): void {
  if (typeof document === "undefined") return;
  const resolved = preference === "system" ? systemTheme() : preference;
  document.documentElement.dataset.theme = resolved;
}

export function ThemePicker() {
  const [preference, setPreference] = useState<ThemePreference>("system");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const next: ThemePreference =
      stored === "light" || stored === "dark" || stored === "system"
        ? stored
        : "system";
    setPreference(next);
    applyTheme(next);

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (window.localStorage.getItem(STORAGE_KEY) === "system") {
        applyTheme("system");
      }
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const choose = (next: ThemePreference) => {
    setPreference(next);
    window.localStorage.setItem(STORAGE_KEY, next);
    applyTheme(next);
  };

  return (
    <div
      className="mt-3 grid grid-cols-3 gap-1.5 rounded-2xl border border-line bg-surface-2/70 p-1.5"
      role="radiogroup"
      aria-label="Appearance"
    >
      {choices.map((choice) => {
        const active = preference === choice.value;
        return (
          <button
            key={choice.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => choose(choice.value)}
            className={cn(
              "flex min-w-0 flex-col items-center gap-1 rounded-xl px-2 py-2.5 text-center transition",
              active
                ? "bg-surface text-plum shadow-[0_1px_0_rgba(46,36,48,.05),0_8px_20px_-16px_rgba(46,36,48,.6)]"
                : "text-mauve hover:bg-surface/60 hover:text-plum",
            )}
          >
            <Icon name={choice.icon} className="size-4" />
            <span className="text-[10.5px] font-semibold">{choice.label}</span>
            <span className="hidden text-[8.5px] leading-tight text-faint sm:block">
              {choice.hint}
            </span>
          </button>
        );
      })}
    </div>
  );
}
