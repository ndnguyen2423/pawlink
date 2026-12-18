import type { Metadata } from "next";
import { Button } from "@repo/ui/button";
import { CheckboxGroup, TextField } from "@repo/ui/form";
import { Page } from "@repo/ui/shell";
import { StateTile } from "@repo/ui/state";
import { Tile } from "@repo/ui/tile";
import { searchPublicPets } from "../../modules/pet/application/use-cases";
import type { RawParams } from "../../modules/pet/application/search-params";
import { publicPetReader } from "../../modules/pet/infrastructure";
import {
  AGE_FILTER_OPTIONS,
  SIZE_OPTIONS,
  SPECIES_OPTIONS,
  petCopy,
} from "../../modules/pet/ui/labels";
import { PetCard } from "../../modules/pet/ui/pet-card";
import { AuthShell } from "../_components/auth-shell";
import { FilterForm } from "./filter-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `${petCopy.discover.title} | PawLink`,
  description: petCopy.discover.lead,
};

function list(value: string | string[] | undefined): string[] {
  return value === undefined ? [] : Array.isArray(value) ? value : [value];
}

function pageHref(params: RawParams, page: number): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (key === "page") continue;
    for (const v of list(value)) query.append(key, v);
  }
  if (page > 1) query.set("page", String(page));
  const text = query.toString();
  return text ? `/discover?${text}` : "/discover";
}

export default async function DiscoverPage({
  searchParams,
}: {
  searchParams: Promise<RawParams>;
}) {
  const params = await searchParams;
  const t = petCopy.discover;

  let result: Awaited<ReturnType<typeof searchPublicPets>> | null = null;
  try {
    result = await searchPublicPets(publicPetReader(), params);
  } catch (error) {
    console.error(
      "discover failed",
      error instanceof Error ? error.name : "unknown",
    );
  }

  const hasFilters = Object.keys(params).some(
    (key) => key !== "page" && list(params[key]).some((v) => v !== ""),
  );

  const query = new URLSearchParams(
    Object.entries(params).flatMap(([key, value]) =>
      list(value).map((v) => [key, v]),
    ),
  ).toString();

  return (
    <AuthShell>
      <Page>
        <section className="public-head" aria-labelledby="discover-title">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1 id="discover-title">{t.heading}</h1>
          <p className="lead">{t.lead}</p>
        </section>

        <Tile as="section" color="cream" aria-labelledby="filters-title">
          <h2 id="filters-title" className="sr-only">
            {t.filtersTitle}
          </h2>
          <FilterForm query={query}>
            <TextField
              id="q"
              name="q"
              label={t.searchLabel}
              defaultValue={list(params.q)[0] ?? ""}
              maxLength={100}
              placeholder={t.searchPlaceholder}
            />
            <CheckboxGroup
              name="species"
              legend={t.species}
              options={SPECIES_OPTIONS}
              selected={list(params.species)}
            />
            <CheckboxGroup
              name="age"
              legend={t.age}
              options={AGE_FILTER_OPTIONS}
              selected={list(params.age)}
            />
            <CheckboxGroup
              name="size"
              legend={t.size}
              options={SIZE_OPTIONS}
              selected={list(params.size)}
            />
            <div className="filters__actions pl-row">
              <Button type="submit" variant="primary">
                {t.submit}
              </Button>
              <Button href="/discover">{t.reset}</Button>
            </div>
          </FilterForm>
        </Tile>

        <div className="public-section">
          {result === null ? (
            <StateTile
              role="alert"
              tone="pink"
              title={t.errorTitle}
              actions={
                <>
                  <Button
                    href={pageHref(
                      params,
                      Number(list(params.page)[0] ?? 1) || 1,
                    )}
                    variant="primary"
                  >
                    {t.retry}
                  </Button>
                  <Button href="/">{t.home}</Button>
                </>
              }
            >
              {t.errorBody}
            </StateTile>
          ) : result.kind === "invalid" ? (
            <StateTile
              role="alert"
              tone="pink"
              title={t.invalidTitle}
              actions={
                <Button href="/discover" variant="primary">
                  {t.reset}
                </Button>
              }
            >
              {t.invalidBody}
            </StateTile>
          ) : result.items.length === 0 ? (
            <StateTile
              role="status"
              title={result.total === 0 ? t.emptyTitle : t.emptyPageTitle}
              actions={
                <>
                  <Button href="/discover" variant="primary">
                    {t.reset}
                  </Button>
                  {hasFilters ? <span>{t.broader}</span> : null}
                </>
              }
            >
              {result.total === 0 ? t.emptyBody : t.emptyPageBody}
            </StateTile>
          ) : (
            <>
              <p className="results-meta" role="status">
                {t.found(result.total)}
              </p>
              <ul className="pet-grid">
                {result.items.map((pet) => (
                  <PetCard key={pet.id} pet={pet} />
                ))}
              </ul>
              <Pager
                params={params}
                page={result.page}
                pageSize={result.pageSize}
                total={result.total}
              />
            </>
          )}
        </div>
      </Page>
    </AuthShell>
  );
}

function Pager({
  params,
  page,
  pageSize,
  total,
}: {
  params: RawParams;
  page: number;
  pageSize: number;
  total: number;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages === 1) return null;
  const t = petCopy.discover;
  return (
    <nav className="pager" aria-label={t.pages}>
      {page > 1 ? (
        <Button href={pageHref(params, page - 1)}>{t.previous}</Button>
      ) : null}
      <span>{t.page(page, pages)}</span>
      {page < pages ? (
        <Button href={pageHref(params, page + 1)}>{t.next}</Button>
      ) : null}
    </nav>
  );
}
