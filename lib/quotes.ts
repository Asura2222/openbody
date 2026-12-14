export type DailyQuote = {
  text: string;
  author: string;
  source?: string;
};

/**
 * A small, curated rotation. These are real, sourced readings — not
 * generated affirmations — and the list is intentionally short enough to
 * read like a familiar book rather than a content feed.
 */
export const QUOTES: DailyQuote[] = [
  {
    text: "The privilege of a lifetime is to become who you truly are.",
    author: "Carl Jung",
    source: "Memories, Dreams, Reflections",
  },
  {
    text: "Who looks outside, dreams; who looks inside, awakes.",
    author: "Carl Jung",
    source: "Letters, Vol. I",
  },
  {
    text: "The shoe that fits one person pinches another; there is no recipe for living that suits all cases.",
    author: "Carl Jung",
    source: "Modern Man in Search of a Soul",
  },
  {
    text: "All that we are is the result of what we have thought.",
    author: "The Buddha",
    source: "Dhammapada, verse 1",
  },
  {
    text: "Drop by drop is the water pot filled. Likewise, the wise one, gathering it little by little, fills themself with good.",
    author: "The Buddha",
    source: "Dhammapada, verse 122",
  },
  {
    text: "Better than a thousand hollow words is one word that brings peace.",
    author: "The Buddha",
    source: "Dhammapada, verse 100",
  },
  {
    text: "You have power over your mind — not outside events. Realize this, and you will find strength.",
    author: "Marcus Aurelius",
    source: "Meditations",
  },
  {
    text: "Waste no more time arguing about what a good man should be. Be one.",
    author: "Marcus Aurelius",
    source: "Meditations, 10.16",
  },
  {
    text: "Confine yourself to the present.",
    author: "Marcus Aurelius",
    source: "Meditations, 7.29",
  },
  {
    text: "We suffer more often in imagination than in reality.",
    author: "Seneca",
    source: "Letters to Lucilius, 13",
  },
  {
    text: "Begin at once to live, and count each separate day as a separate life.",
    author: "Seneca",
    source: "Letters to Lucilius, 101",
  },
  {
    text: "It is not what happens to you, but how you react to it that matters.",
    author: "Epictetus",
    source: "Enchiridion",
  },
  {
    text: "No man is free who is not master of himself.",
    author: "Epictetus",
    source: "Discourses",
  },
  {
    text: "A journey of a thousand miles begins with a single step.",
    author: "Lao Tzu",
    source: "Tao Te Ching, 64",
  },
  {
    text: "Knowing others is intelligence; knowing yourself is true wisdom. Mastering others is strength; mastering yourself is true power.",
    author: "Lao Tzu",
    source: "Tao Te Ching, 33",
  },
  {
    text: "The wound is the place where the light enters you.",
    author: "Rumi",
    source: "Masnavi",
  },
  {
    text: "Let yourself be silently drawn by the strange pull of what you really love. It will not lead you astray.",
    author: "Rumi",
    source: "Masnavi",
  },
  {
    text: "When we are no longer able to change a situation, we are challenged to change ourselves.",
    author: "Viktor E. Frankl",
    source: "Man’s Search for Meaning",
  },
  {
    text: "Everything can be taken from a person but one thing: the last of the human freedoms — to choose one’s attitude in any given set of circumstances.",
    author: "Viktor E. Frankl",
    source: "Man’s Search for Meaning",
  },
  {
    text: "Tell me, what is it you plan to do with your one wild and precious life?",
    author: "Mary Oliver",
    source: "The Summer Day",
  },
  {
    text: "Instructions for living a life: Pay attention. Be astonished. Tell about it.",
    author: "Mary Oliver",
    source: "Sometimes",
  },
  {
    text: "Let everything happen to you: beauty and terror. Just keep going. No feeling is final.",
    author: "Rainer Maria Rilke",
    source: "Book of Hours",
  },
  {
    text: "Almost everything will work again if you unplug it for a few minutes, including you.",
    author: "Anne Lamott",
  },
  {
    text: "Feelings come and go like clouds in a windy sky. Conscious breathing is my anchor.",
    author: "Thich Nhat Hanh",
  },
  {
    text: "Smile, breathe and go slowly.",
    author: "Thich Nhat Hanh",
    source: "Being Peace",
  },
  {
    text: "You are the sky. Everything else is just the weather.",
    author: "Pema Chödrön",
    source: "When Things Fall Apart",
  },
  {
    text: "You do not rise to the level of your goals. You fall to the level of your systems.",
    author: "James Clear",
    source: "Atomic Habits",
  },
  {
    text: "Start where you are. Use what you have. Do what you can.",
    author: "Arthur Ashe",
  },
  {
    text: "The best way out is always through.",
    author: "Robert Frost",
    source: "A Servant to Servants",
  },
  {
    text: "Although the world is full of suffering, it is full also of the overcoming of it.",
    author: "Helen Keller",
    source: "Optimism",
  },
  {
    text: "You may not control all the events that happen to you, but you can decide not to be reduced by them.",
    author: "Maya Angelou",
    source: "Letter to My Daughter",
  },
];

function dayKeyInTimezone(timezone: string): string {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());
    const part = (type: "year" | "month" | "day") =>
      parts.find((item) => item.type === type)?.value ?? "01";
    return `${part("year")}-${part("month")}-${part("day")}`;
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

/** The same date always gets the same reading; the next day moves one along. */
export function quoteForDay(timezone: string): DailyQuote {
  const [year, month, day] = dayKeyInTimezone(timezone).split("-").map(Number);
  const daysSinceEpoch = Math.floor(
    Date.UTC(year, month - 1, day) / 86_400_000,
  );
  const index = ((daysSinceEpoch % QUOTES.length) + QUOTES.length) % QUOTES.length;
  return QUOTES[index];
}

export function quoteDayKey(timezone: string): string {
  return dayKeyInTimezone(timezone);
}
