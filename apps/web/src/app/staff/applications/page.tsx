import { redirect } from "next/navigation";
import { Button } from "@repo/ui/button";
import { CheckboxGroup, SelectField, TextField } from "@repo/ui/form";
import { Page } from "@repo/ui/shell";
import { StateTile } from "@repo/ui/state";
import { Tag } from "@repo/ui/tag";
import { Tile } from "@repo/ui/tile";
import { POOL_PAGE_SIZE } from "../../../modules/adoption/domain/pool-query";
import { APPLICATION_STATUSES } from "../../../modules/adoption/domain/status";
import { listPool } from "../../../modules/adoption/application/staff-queries";
import { statusLabel } from "../../../modules/adoption/ui/labels";
import { staffCopy } from "../../../modules/adoption/ui/staff-copy";
import { requireActor } from "../../_auth/session";
import { AuthShell } from "../../_components/auth-shell";
import { formatDateTime } from "../../_components/format";
import { adoptionDeps } from "../../_composition/adoption";

export const dynamic = "force-dynamic";
export const metadata = { title: `${staffCopy.pool.title} | PawLink` };

type Params = Record<string, string | string[] | undefined>;

const list = (v: string | string[] | undefined) =>
  v === undefined ? [] : Array.isArray(v) ? v : [v];

function pageHref(params: Params, page: number): string {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (key === "page") continue;
    for (const v of list(value)) q.append(key, v);
  }
  if (page > 1) q.set("page", String(page));
  const s = q.toString();
  return s ? `/staff/applications?${s}` : "/staff/applications";
}

/** UC20 pool: applications of the Staff's own shelters with deterministic filters. */
export default async function StaffPoolPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const actor = await requireActor("/staff/applications");
  if (actor.role !== "Staff") redirect("/me/requests");
  if (actor.shelterIds.length === 0) redirect("/staff/no-access");
  const params = await searchParams;
  const result = await listPool(adoptionDeps(), actor, params);
  const t = staffCopy.pool;

  return (
    <AuthShell>
      <Page>
        <section className="public-head" aria-labelledby="pool-title">
          <h1 id="pool-title">{t.title}</h1>
          <p className="lead">{t.lead}</p>
          <p className="pl-row" style={{ marginTop: 12 }}>
            <a className="pl-link" href="/staff/shelters">
              Quản lý trạm
            </a>
            <a className="pl-link" href="/staff/pets">
              {t.pets}
            </a>
          </p>
        </section>
        <Tile color="cream" as="section" aria-labelledby="pool-filters">
          <h2 id="pool-filters" className="sr-only">
            Bộ lọc
          </h2>
          <form className="filters" method="get" action="/staff/applications">
            <CheckboxGroup
              name="status"
              legend={t.status}
              options={APPLICATION_STATUSES.map((s) => ({
                value: s,
                label: statusLabel[s],
              }))}
              selected={list(params.status)}
            />
            <TextField
              id="from"
              name="from"
              type="text"
              label={t.from}
              placeholder="2026-12-01"
              defaultValue={list(params.from)[0] ?? ""}
              maxLength={10}
            />
            <TextField
              id="to"
              name="to"
              type="text"
              label={t.to}
              placeholder="2026-12-31"
              defaultValue={list(params.to)[0] ?? ""}
              maxLength={10}
            />
            <SelectField
              id="sort"
              name="sort"
              label={t.sort}
              defaultValue={list(params.sort)[0] ?? "submitted"}
              options={[
                { value: "submitted", label: t.sortSubmitted },
                { value: "updated", label: t.sortUpdated },
              ]}
            />
            <SelectField
              id="order"
              name="order"
              label={t.order}
              defaultValue={list(params.order)[0] ?? "asc"}
              options={[
                { value: "asc", label: t.asc },
                { value: "desc", label: t.desc },
              ]}
            />
            <div className="filters__actions pl-row">
              <Button type="submit" variant="primary">
                {t.apply}
              </Button>
              <Button href="/staff/applications">{t.reset}</Button>
            </div>
          </form>
        </Tile>

        <div className="public-section">
          {result.kind === "validation" ? (
            <StateTile
              role="alert"
              tone="pink"
              title={t.invalid}
              actions={
                <Button href="/staff/applications" variant="primary">
                  {t.reset}
                </Button>
              }
            >
              {Object.values(result.fields).join(" ")}
            </StateTile>
          ) : result.kind !== "ok" ? (
            <StateTile role="alert" tone="pink" title={t.emptyTitle}>
              {t.emptyBody}
            </StateTile>
          ) : result.items.length === 0 ? (
            <StateTile
              role="status"
              title={t.emptyTitle}
              actions={
                <Button href="/staff/applications" variant="primary">
                  {t.reset}
                </Button>
              }
            >
              {t.emptyBody}
            </StateTile>
          ) : (
            <>
              <p className="results-meta" role="status">
                {t.found(result.total)}
              </p>
              <ul className="notification-list">
                {result.items.map((item) => (
                  <li key={item.id}>
                    <Tile>
                      <h2 style={{ fontSize: 22 }}>{item.petName}</h2>
                      <p style={{ margin: "6px 0" }}>
                        <Tag>{statusLabel[item.status]}</Tag>
                      </p>
                      <p>
                        {t.applicant}: {item.contactName}
                      </p>
                      <p className="notification-time">
                        {t.submitted}: {formatDateTime(item.createdAt)}
                      </p>
                      <a
                        className="pl-link"
                        href={`/staff/applications/${item.id}`}
                      >
                        {t.open}
                      </a>
                    </Tile>
                  </li>
                ))}
              </ul>
              {result.total > POOL_PAGE_SIZE ? (
                <nav className="pager" aria-label="Các trang">
                  {result.query.page > 1 ? (
                    <Button href={pageHref(params, result.query.page - 1)}>
                      {t.previous}
                    </Button>
                  ) : null}
                  <span>
                    {t.page(
                      result.query.page,
                      Math.ceil(result.total / POOL_PAGE_SIZE),
                    )}
                  </span>
                  {result.query.page * POOL_PAGE_SIZE < result.total ? (
                    <Button href={pageHref(params, result.query.page + 1)}>
                      {t.next}
                    </Button>
                  ) : null}
                </nav>
              ) : null}
            </>
          )}
        </div>
      </Page>
    </AuthShell>
  );
}
