/** The part of a question the "current question" rule needs. */
export interface QuestionState {
  id: string;
  askedAt: Date;
  answeredAt: Date | null;
}

/**
 * The question the applicant is expected to answer: the newest unanswered one,
 * ties broken by the larger id. The page, the staff view and the write path all
 * use this one rule so a screen and the server never disagree.
 */
export function currentQuestion<T extends QuestionState>(
  questions: readonly T[],
): T | null {
  let best: T | null = null;
  for (const q of questions) {
    if (q.answeredAt !== null) continue;
    if (
      !best ||
      q.askedAt.getTime() > best.askedAt.getTime() ||
      (q.askedAt.getTime() === best.askedAt.getTime() && q.id > best.id)
    )
      best = q;
  }
  return best;
}

/** An unanswered question that a newer question has replaced. It stays in the history. */
export function isSuperseded<T extends QuestionState>(
  questions: readonly T[],
  question: T,
): boolean {
  return (
    question.answeredAt === null &&
    currentQuestion(questions)?.id !== question.id
  );
}
