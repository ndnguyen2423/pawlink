import { notFound } from "next/navigation";
import { Page } from "@repo/ui/shell";
import { Tile } from "@repo/ui/tile";
import { Button } from "@repo/ui/button";
import { staffProfile } from "../../../../modules/shelter/application/profiles";
import { AuthShell } from "../../../_components/auth-shell";
import { requireActor } from "../../../_auth/session";
import { profiles, policies } from "../../../_composition/shelter";
import { publishedPolicies } from "../../../../modules/shelter/application/policies";
import { PolicyForm } from "../policy-form";
import { ProfileForm } from "../profile-form";
import "../../../shelters/shelter.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Quản lý hồ sơ trạm | PawLink" };
export default async function ManageShelter({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const actor = await requireActor("/staff/shelters");
  const profile = await staffProfile(profiles(), actor, id);
  if (!profile) notFound();
  const current = await publishedPolicies(policies().store, id);
  const { saved } = await searchParams;
  return (
    <AuthShell>
      <Page>
        <div className="shelter-page">
          <a
            className="detail-back"
            href={
              actor.shelterIds.length > 1
                ? "/staff/shelters"
                : "/staff/applications"
            }
          >
            ←{" "}
            {actor.shelterIds.length > 1 ? "Chọn trạm khác" : "Không gian trạm"}
          </a>
          <section className="public-head">
            <p className="eyebrow">Quản lý trạm</p>
            <h1>{profile.name}</h1>
            <Button href={`/shelters/${id}`}>Xem trang công khai</Button>
            {saved === "profile" ? (
              <p role="status" className="pl-message">
                Đã cập nhật hồ sơ trạm.
              </p>
            ) : null}
          </section>
          <div className="shelter-grid">
            <Tile as="section">
              <h2>Thông tin trạm</h2>
              <ProfileForm profile={profile} key={profile.revision} />
            </Tile>
            <div className="shelter-policies">
              {(["adoption", "intake"] as const).map((topic) => (
                <Tile
                  key={topic}
                  as="section"
                  id={topic}
                  color={topic === "adoption" ? "lavender" : "butter"}
                >
                  <h2>
                    {topic === "adoption"
                      ? "Chính sách nhận nuôi"
                      : "Chính sách tiếp nhận"}
                  </h2>
                  <p>
                    {current[topic]
                      ? `Đang áp dụng · v${current[topic].version}`
                      : "Chưa công bố"}
                  </p>
                  {saved === topic ? (
                    <p role="status" className="pl-message">
                      Đã công bố phiên bản mới.
                    </p>
                  ) : null}
                  <PolicyForm
                    key={current[topic]?.versionId ?? "first"}
                    id={id}
                    topic={topic}
                    policy={current[topic]}
                  />
                </Tile>
              ))}
            </div>
          </div>
        </div>
      </Page>
    </AuthShell>
  );
}
