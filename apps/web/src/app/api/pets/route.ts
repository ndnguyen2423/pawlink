import { searchPublicPets } from "../../../modules/pet/application/use-cases";
import { publicPetReader } from "../../../modules/pet/infrastructure";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const params: Record<string, string[]> = {};
  for (const [key, value] of new URL(request.url).searchParams) {
    (params[key] ??= []).push(value);
  }
  try {
    const result = await searchPublicPets(publicPetReader(), params);
    if (result.kind === "invalid") {
      return Response.json(
        { error: "invalid_request", errors: result.errors },
        { status: 400 },
      );
    }
    return Response.json({
      items: result.items,
      page: result.page,
      pageSize: result.pageSize,
      total: result.total,
    });
  } catch (error) {
    console.error(
      "pets search failed",
      error instanceof Error ? error.name : "unknown",
    );
    return Response.json({ error: "server_error" }, { status: 503 });
  }
}
