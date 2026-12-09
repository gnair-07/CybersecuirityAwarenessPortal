const STORAGE_PREFIX = 'cyberaware.answers.';

/** Persists in-progress selections so a page refresh does not lose answers. */
export function loadSavedAnswers(attemptId: string): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${attemptId}`);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed as Record<string, unknown>).filter(
        (entry): entry is [string, string] => typeof entry[1] === 'string',
      ),
    );
  } catch {
    return {};
  }
}

export function saveAnswers(
  attemptId: string,
  answers: Record<string, string>,
): void {
  try {
    window.localStorage.setItem(
      `${STORAGE_PREFIX}${attemptId}`,
      JSON.stringify(answers),
    );
  } catch {
    // Storage can be unavailable in private browsing; the quiz still works.
  }
}

export function clearSavedAnswers(attemptId: string): void {
  try {
    window.localStorage.removeItem(`${STORAGE_PREFIX}${attemptId}`);
  } catch {
    // Ignore storage failures.
  }
}
