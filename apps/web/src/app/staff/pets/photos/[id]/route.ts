import { petPhoto } from "../../../../_components/pet-photo";
export const dynamic = "force-dynamic";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return petPhoto((await params).id, "staff");
}
