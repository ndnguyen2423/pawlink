import { Tag } from "@repo/ui/tag";
import { Tile } from "@repo/ui/tile";
import type {
  IntakeDetail,
  IntakeListItem,
} from "../../modules/intake/application/ports";
import { intakeCopy } from "../../modules/appointment/ui/copy";
import { formatDateTime } from "./format";

/** The label that keeps seeded demo data from being mistaken for a real request. */
export function SimulatedNotice() {
  return (
    <p className="pl-message" role="note">
      {intakeCopy.simulated}
    </p>
  );
}

export function IntakeList({
  items,
  hrefBase,
  empty,
}: {
  items: IntakeListItem[];
  hrefBase: string;
  empty: string;
}) {
  if (items.length === 0) return <p>{empty}</p>;
  return (
    <ul className="notification-list">
      {items.map((i) => (
        <li key={i.id}>
          <Tile>
            <h2 style={{ fontSize: 24 }}>{i.animalName}</h2>
            <p style={{ margin: "8px 0" }}>
              <Tag>{intakeCopy.status[i.status]}</Tag>{" "}
              <Tag>{intakeCopy.kind[i.kind]}</Tag>
            </p>
            {i.simulated ? (
              <p className="notification-time">{intakeCopy.simulated}</p>
            ) : null}
            <a className="pl-link" href={`${hrefBase}/${i.id}`}>
              {intakeCopy.list.open}
            </a>
          </Tile>
        </li>
      ))}
    </ul>
  );
}

export function IntakeFacts({ intake }: { intake: IntakeDetail }) {
  const t = intakeCopy.detail;
  return (
    <Tile as="section" aria-labelledby="intake-info">
      <h2 id="intake-info" style={{ fontSize: 24 }}>
        {intake.animalName}
      </h2>
      <dl className="pet-facts" style={{ marginTop: 16 }}>
        <div>
          <dt>{t.species}</dt>
          <dd>{intakeCopy.species[intake.species]}</dd>
        </div>
        <div>
          <dt>{t.shelter}</dt>
          <dd>{intake.shelterName}</dd>
        </div>
        {intake.policy ? (
          <div>
            <dt>Chính sách khi gửi yêu cầu · v{intake.policy.version}</dt>
            <dd style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
              {intake.policy.content}
            </dd>
          </div>
        ) : null}
        {intake.description ? (
          <div>
            <dt>{t.description}</dt>
            <dd>{intake.description}</dd>
          </div>
        ) : null}
        {intake.carerName ? (
          <div>
            <dt>{t.carer}</dt>
            <dd>{intake.carerName}</dd>
          </div>
        ) : null}
        {intake.surrenderReason ? (
          <div>
            <dt>{t.surrenderReason}</dt>
            <dd>{intake.surrenderReason}</dd>
          </div>
        ) : null}
        {intake.foundAt ? (
          <div>
            <dt>{t.foundAt}</dt>
            <dd>{formatDateTime(intake.foundAt)}</dd>
          </div>
        ) : null}
        {intake.foundLocation ? (
          <div>
            <dt>{t.foundLocation}</dt>
            <dd>{intake.foundLocation}</dd>
          </div>
        ) : null}
        {intake.identifyingFeatures ? (
          <div>
            <dt>{t.features}</dt>
            <dd>{intake.identifyingFeatures}</dd>
          </div>
        ) : null}
        {intake.observedCondition ? (
          <div>
            <dt>{t.condition}</dt>
            <dd>{intake.observedCondition}</dd>
          </div>
        ) : null}
        {intake.statusReason ? (
          <div>
            <dt>{t.reason}</dt>
            <dd>{intake.statusReason}</dd>
          </div>
        ) : null}
        {intake.receivedAt ? (
          <div>
            <dt>{t.receivedAt}</dt>
            <dd>{formatDateTime(intake.receivedAt)}</dd>
          </div>
        ) : null}
      </dl>
    </Tile>
  );
}

/** Questions the shelter asked and the owner's answers, oldest first. */
export function IntakeQuestions({ intake }: { intake: IntakeDetail }) {
  if (intake.questions.length === 0) return null;
  const t = intakeCopy.detail;
  return (
    <Tile as="section" aria-labelledby="intake-questions">
      <h2 id="intake-questions" style={{ fontSize: 24 }}>
        {t.questions}
      </h2>
      <ul className="notification-list" style={{ marginTop: 12 }}>
        {intake.questions.map((q) => (
          <li key={q.id}>
            <p>
              <strong>{q.question}</strong>
            </p>
            <p>
              {q.answer ? (
                <>
                  {t.answerLabel}: {q.answer}
                </>
              ) : (
                <em>{t.unanswered}</em>
              )}
            </p>
            <p className="notification-time">{formatDateTime(q.askedAt)}</p>
          </li>
        ))}
      </ul>
    </Tile>
  );
}

/** The request's history in order, for the owner and the shelter alike. */
export function IntakeHistory({ intake }: { intake: IntakeDetail }) {
  if (intake.history.length === 0) return null;
  const t = intakeCopy.detail;
  return (
    <Tile as="section" aria-labelledby="intake-history">
      <h2 id="intake-history" style={{ fontSize: 24 }}>
        {t.history}
      </h2>
      <ol className="notification-list" style={{ marginTop: 12 }}>
        {intake.history.map((h, i) => (
          <li key={i}>
            <p>{intakeCopy.events[h.eventType] ?? h.eventType}</p>
            {h.reason ? <p>{h.reason}</p> : null}
            <p className="notification-time">{formatDateTime(h.createdAt)}</p>
          </li>
        ))}
      </ol>
    </Tile>
  );
}
