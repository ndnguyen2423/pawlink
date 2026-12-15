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
        {intake.description ? (
          <div>
            <dt>{t.description}</dt>
            <dd>{intake.description}</dd>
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
