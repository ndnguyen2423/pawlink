import type { Clock } from "../../../shared/clock";
import type { Tx, TransactionRunner } from "../../../shared/db/transaction";
import type { NotificationPort } from "../../identity/application/contracts";
import type {
  PetAvailabilityContract,
  PetSummaryReader,
} from "../../pet/application/contracts";
import type { ShelterPolicyReader } from "../../shelter/application/contracts";
import type { HousingType } from "../domain/application-form";
import type { PoolQuery } from "../domain/pool-query";
import type { ApplicationStatus } from "../domain/status";

export interface ApplicationRecord {
  id: string;
  userId: string;
  petId: string;
  shelterId: string;
  status: ApplicationStatus;
  statusReason: string | null;
  contactName: string;
  contactPhone: string;
  contactAddress: string;
  housingType: HousingType;
  housingNotes: string | null;
  experience: string;
  carePlan: string;
  policyVersionId: string;
  policySnapshot: string;
  acknowledgedAt: Date;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface NewApplication {
  userId: string;
  petId: string;
  shelterId: string;
  contactName: string;
  contactPhone: string;
  contactAddress: string;
  housingType: HousingType;
  housingNotes: string | null;
  experience: string;
  carePlan: string;
  policyVersionId: string;
  policySnapshot: string;
  acknowledgedAt: Date;
}

export interface AdoptionEvent {
  applicationId: string;
  actorUserId: string | null;
  eventType: string;
  fromStatus: ApplicationStatus | null;
  toStatus: ApplicationStatus | null;
  reason: string | null;
}

export interface InformationRequest {
  id: string;
  applicationId: string;
  question: string;
  askedAt: Date;
  answer: string | null;
  answeredAt: Date | null;
}

/** Writes. Every method runs inside the caller's transaction. */
export interface ApplicationRepository {
  insert(tx: Tx, application: NewApplication): Promise<string>;
  /** Id of the user's non-terminal application for the pet, if any. */
  existingActiveId(
    tx: Tx,
    userId: string,
    petId: string,
  ): Promise<string | null>;
  /** The pet of an application the user owns, without locking. */
  petOfOwned(
    tx: Tx,
    applicationId: string,
    userId: string,
  ): Promise<string | null>;
  petOf(
    tx: Tx,
    applicationId: string,
  ): Promise<{ petId: string; shelterId: string } | null>;
  lockById(tx: Tx, applicationId: string): Promise<ApplicationRecord | null>;
  /** Non-terminal applications of the pet, optionally excluding one, locked in id order. */
  lockActiveOfPet(
    tx: Tx,
    petId: string,
    excludeId?: string,
  ): Promise<ApplicationRecord[]>;
  /** Sets the status only if it is still `expected`; false otherwise. */
  updateStatus(
    tx: Tx,
    applicationId: string,
    expected: ApplicationStatus,
    to: ApplicationStatus,
    reason: string | null,
  ): Promise<boolean>;
  addEvent(tx: Tx, event: AdoptionEvent): Promise<void>;
  addInformationRequest(
    tx: Tx,
    applicationId: string,
    question: string,
    askedBy: string,
  ): Promise<void>;
  openInformationRequest(
    tx: Tx,
    applicationId: string,
  ): Promise<InformationRequest | null>;
  /** Saves the answer only while that question of that application is still unanswered; false otherwise. */
  answerInformationRequest(
    tx: Tx,
    applicationId: string,
    requestId: string,
    answer: string,
  ): Promise<boolean>;
  findVisitOutcome(
    tx: Tx,
    appointmentId: string,
  ): Promise<VisitOutcomeRecord | null>;
  insertVisitOutcome(
    tx: Tx,
    outcome: Omit<VisitOutcomeRecord, "decidedAt">,
  ): Promise<void>;
  /** The visit of this application with Further review needed, if it has no conclusion yet. */
  openFurtherReviewVisit(
    tx: Tx,
    applicationId: string,
  ): Promise<VisitOutcomeRecord | null>;
  findConclusion(
    tx: Tx,
    applicationId: string,
  ): Promise<ConclusionRecord | null>;
  insertConclusion(
    tx: Tx,
    conclusion: Omit<ConclusionRecord, "decidedAt">,
  ): Promise<void>;
}

export interface VisitOutcomeRecord {
  applicationId: string;
  appointmentId: string;
  outcome: "Suitable" | "NotSuitable" | "FurtherReview";
  reason: string | null;
  decidedBy: string;
  decidedAt: Date;
}

export interface ConclusionRecord {
  applicationId: string;
  visitAppointmentId: string;
  result: "Suitable" | "NotSuitable";
  reason: string | null;
  decidedBy: string;
  decidedAt: Date;
}

export interface ApplicationListItem {
  id: string;
  petId: string;
  status: ApplicationStatus;
  updatedAt: Date;
  createdAt: Date;
}

export interface HistoryEntry {
  eventType: string;
  fromStatus: ApplicationStatus | null;
  toStatus: ApplicationStatus | null;
  reason: string | null;
  createdAt: Date;
}

export interface ApplicationDetail {
  id: string;
  petId: string;
  shelterId: string;
  status: ApplicationStatus;
  statusReason: string | null;
  contactName: string;
  contactPhone: string;
  contactAddress: string;
  housingType: HousingType;
  housingNotes: string | null;
  experience: string;
  carePlan: string;
  policyVersion: number;
  policySnapshot: string;
  acknowledgedAt: Date;
  createdAt: Date;
  history: HistoryEntry[];
  informationRequests: InformationRequest[];
  visitOutcomes: Omit<VisitOutcomeRecord, "applicationId">[];
  conclusion: Omit<ConclusionRecord, "applicationId"> | null;
}

export interface PoolEntry {
  id: string;
  petId: string;
  status: ApplicationStatus;
  contactName: string;
  createdAt: Date;
  updatedAt: Date;
}

/** Reads for a signed-in User or for Staff, always filtered by owner or shelter in SQL (design D3). */
export interface ApplicationReader {
  listForUser(userId: string): Promise<ApplicationListItem[]>;
  getForUser(
    applicationId: string,
    userId: string,
  ): Promise<ApplicationDetail | null>;
  /** Shelter-scoped pool with deterministic filters (UC20, OP07). */
  pool(
    shelterIds: readonly string[],
    query: PoolQuery,
  ): Promise<{ items: PoolEntry[]; total: number }>;
  /** One application, only when it belongs to one of the given shelters. */
  getForShelters(
    applicationId: string,
    shelterIds: readonly string[],
  ): Promise<ApplicationDetail | null>;
}

/**
 * Consumed from the appointment context (PAW-52). Ending an application
 * cancels its Pending Confirmation and Confirmed appointments in the same
 * transaction and keeps the others in history.
 */
export interface AppointmentCanceller {
  cancelActive(
    tx: Tx,
    request: { kind: "adoption"; id: string },
    reason: string,
    actorUserId: string,
  ): Promise<void>;
}

export interface AdoptionDeps {
  run: TransactionRunner;
  repo: ApplicationRepository;
  reader: ApplicationReader;
  pets: PetAvailabilityContract;
  petSummaries: PetSummaryReader;
  policies: ShelterPolicyReader;
  notifications: NotificationPort;
  appointments: AppointmentCanceller;
  clock: Clock;
}
