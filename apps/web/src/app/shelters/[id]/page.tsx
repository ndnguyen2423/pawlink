import { Button } from "@repo/ui/button";
import { Page } from "@repo/ui/shell";
import { Tile } from "@repo/ui/tile";
import { StateTile } from "@repo/ui/state";
import { publicProfile } from "../../../modules/shelter/application/profiles";
import { AuthShell } from "../../_components/auth-shell";
import { profiles, policies } from "../../_composition/shelter";
import { publishedPolicies } from "../../../modules/shelter/application/policies";
import "../shelter.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Trạm cứu hộ | PawLink" };

export default async function ShelterPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const info = await publicProfile(profiles(), id);
  if (!info)
    return (
      <AuthShell>
        <Page>
          <div className="shelter-page public-section">
            <StateTile
              tone="butter"
              title="Không tìm thấy trạm"
              actions={<Button href="/discover">Về trang khám phá</Button>}
            >
              Thông tin trạm hiện không có sẵn.
            </StateTile>
          </div>
        </Page>
      </AuthShell>
    );
  const current = await publishedPolicies(policies().store, id);
  return (
    <AuthShell>
      <Page>
        <div className="shelter-page">
          <a className="detail-back" href="/discover">
            ← Khám phá thú cưng
          </a>
          <section className="public-head">
            <p className="eyebrow">Hồ sơ trạm cứu hộ</p>
            <h1>{info.name}</h1>
            {info.introduction ? (
              <p className="lead shelter-text">{info.introduction}</p>
            ) : null}
          </section>
          <div className="shelter-grid">
            <Tile color="mint" as="section" id="contact">
              <h2>Liên hệ và địa chỉ</h2>
              <dl className="shelter-facts">
                <dt>Địa chỉ</dt>
                <dd>{info.address || "Trạm chưa công bố địa chỉ."}</dd>
                {info.hours ? (
                  <>
                    <dt>Giờ mở cửa</dt>
                    <dd>{info.hours}</dd>
                  </>
                ) : null}
                {info.phone ? (
                  <>
                    <dt>Điện thoại</dt>
                    <dd>
                      <a
                        className="pl-link"
                        href={`tel:${info.phone.replace(/[^+0-9]/g, "")}`}
                      >
                        {info.phone}
                      </a>
                    </dd>
                  </>
                ) : null}
                {info.email ? (
                  <>
                    <dt>Email</dt>
                    <dd>
                      <a className="pl-link" href={`mailto:${info.email}`}>
                        {info.email}
                      </a>
                    </dd>
                  </>
                ) : null}
              </dl>
              {!info.email && !info.phone ? (
                <p>Trạm chưa công bố thông tin liên hệ.</p>
              ) : null}
            </Tile>
            <div className="shelter-policies">
              {(["adoption", "intake"] as const).map((topic) => {
                const adoption = topic === "adoption";
                const policy = current[topic];
                return (
                  <Tile
                    as="section"
                    key={topic}
                    id={topic}
                    color={adoption ? "lavender" : "butter"}
                  >
                    <h2>
                      {adoption
                        ? "Chính sách nhận nuôi"
                        : "Chính sách tiếp nhận"}{" "}
                      {policy ? (
                        <span className="pl-tag">v{policy.version}</span>
                      ) : null}
                    </h2>
                    <p className="shelter-text">
                      {policy?.content ?? (
                        <>
                          Trạm chưa công bố chính sách này.{" "}
                          <a className="pl-link" href="#contact">
                            Liên hệ trạm
                          </a>{" "}
                          để biết thêm chi tiết.
                        </>
                      )}
                    </p>
                    {adoption ? (
                      <Button href="/discover">Tìm thú cưng</Button>
                    ) : info.acceptsIntake ? (
                      <Button href={`/me/intake/new?shelterId=${info.id}`}>
                        Gửi yêu cầu tiếp nhận
                      </Button>
                    ) : (
                      <p>Trạm đang tạm ngừng tiếp nhận.</p>
                    )}
                  </Tile>
                );
              })}
            </div>
          </div>
        </div>
      </Page>
    </AuthShell>
  );
}
