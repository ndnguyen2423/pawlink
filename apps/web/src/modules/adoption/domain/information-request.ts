/** The part of a question the "current question" rule needs. */
export interface QuestionState {
  id: string;
  answeredAt: Date | null;
}

/**
 * The question the applicant is expected to answer: the newest question asked,
 * if it is still unanswered. "Newest" is the position in the list, which the
 * read model returns in asking order (`asked_at, id`), the same order the write
 * path uses (`asked_at DESC, id DESC`). Timestamps are never compared here
 * because a JavaScript Date cannot hold the database's microseconds; two
 * questions less than a millisecond apart would otherwise tie.
 */
export function currentQuestion<T extends QuestionState>(
  questions: readonly T[],
): T | null {
  const newest = questions[questions.length - 1];
  return newest && newest.answeredAt === null ? newest : null;
}

/**
 * An unanswered question that a newer question has replaced, whether or not
 * that newer question has been answered since. It stays in the history.
 */
export function isSuperseded<T extends QuestionState>(
  questions: readonly T[],
  question: T,
): boolean {
  return (
    question.answeredAt === null &&
    questions[questions.length - 1]?.id !== question.id
  );
}
