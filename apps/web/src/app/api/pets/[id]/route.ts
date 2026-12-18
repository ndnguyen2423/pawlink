import { getPublicPet } from "../../../../modules/pet/application/use-cases";
import { publicPetReader } from "../../../../modules/pet/infrastructure";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await context.params;
  try {
    const result = await getPublicPet(publicPetReader(), id);
    if (result.kind === "not_found") {
      return Response.json({ error: "not_found" }, { status: 404 });
    }
    return Response.json(result.pet);
  } catch (error) {
    console.error(
      "pet detail failed",
      error instanceof Error ? error.name : "unknown",
    );
    return Response.json({ error: "server_error" }, { status: 503 });
  }
}
