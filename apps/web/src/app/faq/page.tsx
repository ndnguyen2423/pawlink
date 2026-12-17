import { Page } from "@repo/ui/shell";
import { Tile } from "@repo/ui/tile";
import { Button } from "@repo/ui/button";
import { topics, findTopic } from "../../landing/content/guidance";
import { faqDisclaimer } from "../../landing/content/faq";
import { getActor } from "../_auth/session";
import { AuthShell } from "../_components/auth-shell";
import {
  hasShelterPages,
  intakeDestination,
  shelterDestination,
} from "../_components/navigation";
import { readGuidance } from "../_composition/guidance";
import "./faq.css";

export const metadata = { title: "Hỏi đáp | PawLink" };

export default async function Help({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string; shelterId?: string }>;
}) {
  const { topic, shelterId } = await searchParams;
  const active = findTopic(topic);
  const actor = await getActor();
  const contact = topic === "contact";
  const directory =
    active && (contact || topic === "policy")
      ? await readGuidance(!hasShelterPages ? shelterId : undefined)
      : null;
  return (
    <AuthShell>
      <Page>
        <div className="help-page">
          <a className="detail-back" href={topic ? "/faq" : "/#faq"}>
            ← {topic ? "Tất cả chủ đề" : "Về trang chủ"}
          </a>
          <section className="public-head">
            <p className="eyebrow">Hỏi đáp PawLink</p>
            <h1>{active?.label ?? "Bạn cần hỗ trợ gì?"}</h1>
            <p className="lead">
              {topic && !active
                ? "Chưa có câu trả lời cho chủ đề này. Hãy chọn chủ đề khác hoặc liên hệ trạm."
                : faqDisclaimer}
            </p>
          </section>
          <nav
            aria-label="Chủ đề hỏi đáp"
            className={active ? "help-links" : "help-index"}
          >
            {topics.map((t) => (
              <a
                key={t.key}
                className={
                  !active
                    ? "help-topic"
                    : active === t
                      ? "btn"
                      : "btn secondary"
                }
                aria-current={active === t ? "page" : undefined}
                href={`/faq?topic=${t.key}`}
              >
                {active ? (
                  t.label
                ) : (
                  <>
                    <strong>
                      {t.label} <span aria-hidden="true">↗</span>
                    </strong>
                    <span>{t.questions[0]?.question}</span>
                  </>
                )}
              </a>
            ))}
          </nav>
          {active ? (
            <div className="help-grid">
              <div className="faq-list">
                {active.questions.map((item) => (
                  <details className="faq-item" key={item.question}>
                    <summary>
                      <span>{item.question}</span>
                      <span className="faq-icon" aria-hidden="true" />
                    </summary>
                    <p>{item.answer}</p>
                  </details>
                ))}
              </div>
              <Tile as="section" color="mint" id="shelter">
                <h2>{directory ? "Chọn trạm cứu hộ" : "Bước tiếp theo"}</h2>
                {directory ? (
                  <>
                    {directory.shelter ? (
                      <>
                        <h3>{directory.shelter.name}</h3>
                        {contact ? (
                          <p>Trạm chưa có thông tin liên hệ công khai.</p>
                        ) : directory.policy ? (
                          <>
                            <strong>
                              Chính sách nhận nuôi · v{directory.policy.version}
                            </strong>
                            <p className="help-policy">
                              {directory.policy.content}
                            </p>
                          </>
                        ) : (
                          <p>Chưa có chính sách nhận nuôi.</p>
                        )}
                        <a className="pl-link" href={`/faq?topic=${topic}`}>
                          Chọn trạm khác
                        </a>
                      </>
                    ) : null}
                    {!directory.shelter &&
                      directory.shelters.map((s) => (
                        <div key={s.id} className="help-row">
                          <h3>{s.name}</h3>
                          {contact ? (
                            <a
                              className="pl-link"
                              href={shelterDestination(s.id, "contact")}
                            >
                              Thông tin liên hệ
                            </a>
                          ) : (
                            <>
                              <a
                                className="pl-link"
                                href={shelterDestination(s.id, "adoption")}
                              >
                                Nhận nuôi
                              </a>
                              {hasShelterPages ? (
                                <a
                                  className="pl-link"
                                  href={shelterDestination(s.id, "intake")}
                                >
                                  Tiếp nhận
                                </a>
                              ) : null}
                            </>
                          )}
                        </div>
                      ))}
                    {!directory.shelters.length ? (
                      <p>Chưa có trạm để hiển thị.</p>
                    ) : null}
                  </>
                ) : null}
                <div className="help-actions">
                  {topic === "intake" ? (
                    <Button href={intakeDestination(actor)}>
                      {actor?.role === "Staff"
                        ? "Quản lý tiếp nhận"
                        : "Gửi yêu cầu tiếp nhận"}
                    </Button>
                  ) : (
                    <Button href="/discover">Khám phá thú cưng</Button>
                  )}
                  {actor?.role === "User" ? (
                    <a
                      className="pl-link"
                      href={topic === "intake" ? "/me/intake" : "/me/requests"}
                    >
                      Xem yêu cầu của tôi
                    </a>
                  ) : null}
                  {!directory ? (
                    <a className="pl-link" href="/faq?topic=policy">
                      Đọc chính sách của trạm
                    </a>
                  ) : null}
                  {!contact ? (
                    <a className="pl-link" href="/faq?topic=contact">
                      Liên hệ trạm
                    </a>
                  ) : null}
                </div>
              </Tile>
            </div>
          ) : null}
        </div>
      </Page>
    </AuthShell>
  );
}
