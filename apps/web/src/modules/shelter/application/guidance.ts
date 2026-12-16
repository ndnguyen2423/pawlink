import type { ShelterPolicyReader } from "./contracts";

export interface ShelterDirectory {
  list(): Promise<{ id: string; name: string }[]>;
}

// Legacy installations have published adoption text but no UC06 page yet.
export async function shelterGuidance(
  directory: ShelterDirectory,
  reader: ShelterPolicyReader,
  selected?: string,
) {
  const shelters = await directory.list();
  const shelter = shelters.find((item) => item.id === selected);
  const policy = shelter ? await reader.currentOf(shelter.id) : null;
  return { shelters, shelter, policy };
}
