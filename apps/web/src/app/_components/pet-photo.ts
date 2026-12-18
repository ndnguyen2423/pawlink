import { readPhoto } from "../../modules/pet/application/records";
import { buildRecordDeps } from "../_composition/pet";
import { getActor } from "../_auth/session";

export async function petPhoto(id: string, audience: "staff" | "public") {
  const image = await readPhoto(
    buildRecordDeps().store,
    id,
    audience === "public" ? "public" : await getActor(),
  );
  return new Response(image ? new Uint8Array(image) : null, {
    status: image ? 200 : 404,
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Type": "image/webp",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
