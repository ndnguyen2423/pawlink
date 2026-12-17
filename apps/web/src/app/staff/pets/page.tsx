import { redirect } from "next/navigation";
import { Button } from "@repo/ui/button";
import { Page } from "@repo/ui/shell";
import { Tile } from "@repo/ui/tile";
import { listShelterPets } from "../../../modules/pet/application/shelter-pets";
import { requireActor } from "../../_auth/session";
import { AuthShell } from "../../_components/auth-shell";
import { buildRecordDeps } from "../../_composition/pet";
import { PetStatus } from "./status";

export const dynamic = "force-dynamic";
export const metadata = { title: "Hồ sơ thú cưng | PawLink" };

export default async function StaffPetsPage() {
  const actor = await requireActor("/staff/pets");
  if (actor.role !== "Staff") redirect("/me/requests");
  const result = await listShelterPets(buildRecordDeps().list, actor);
  if (result.kind !== "ok") redirect("/staff/no-access");
  return (
    <AuthShell>
      <Page>
        <section className="public-head">
          <p className="eyebrow">Không gian nhân viên</p>
          <h1>Hồ sơ thú cưng</h1>
          <p className="lead">
            Chỉ các bé đã đăng tin và sẵn sàng nhận nuôi mới xuất hiện công
            khai.
          </p>
          <div className="pl-row" style={{ marginTop: 16 }}>
            <Button href="/staff/pets/new" variant="primary">
              Tạo hồ sơ
            </Button>
            <Button href="/staff/intake">Đơn tiếp nhận</Button>
          </div>
        </section>
        {result.pets.length === 0 ? (
          <Tile>Trạm chưa có hồ sơ thú cưng.</Tile>
        ) : (
          <ul className="notification-list">
            {result.pets.map((pet) => {
              const name = pet.name || `Chưa đặt tên · ${pet.id.slice(0, 8)}`;
              return (
                <li key={pet.id}>
                  <Tile>
                    <div
                      className="pl-row"
                      style={{ justifyContent: "space-between" }}
                    >
                      <div style={{ minWidth: 0, overflowWrap: "anywhere" }}>
                        <h2 style={{ fontSize: 22 }}>{name}</h2>
                        <PetStatus pet={pet} />
                      </div>
                      <Button
                        href={`/staff/pets/${pet.id}`}
                        aria-label={`Mở hồ sơ ${name}`}
                      >
                        Mở hồ sơ
                      </Button>
                    </div>
                  </Tile>
                </li>
              );
            })}
          </ul>
        )}
      </Page>
    </AuthShell>
  );
}
