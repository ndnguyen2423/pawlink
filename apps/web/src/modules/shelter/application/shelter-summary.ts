/** Stable, public contract other contexts may read about a shelter. */
export interface ShelterSummary {
  id: string;
  name: string;
  policyUrl: string | null;
}
