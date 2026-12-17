import type { Clock } from "../../../shared/clock";
import type { ShelterPolicyReader } from "../../shelter/application/contracts";
import type { Tx, TransactionRunner } from "../../../shared/db/transaction";
import type { AppointmentLifecycle } from "../../appointment/application/contracts";
import type { NotificationPort } from "../../identity/application/contracts";
import type { PetIntakeContract } from "../../pet/application/contracts";
import type { IntakeSubmission } from "../domain/intake-form";
import type { IntakeKind, IntakeStatus } from "../domain/status";

export interface IntakeRecord {
  id: string;
  userId: string;
  shelterId: string;
  kind: IntakeKind;
  status: IntakeStatus;
  animalName: string;
  species: "Dog" | "Cat" | "Other";
  description: string | null;
  simulated: boolean;
  statusReason: string | null;
  receivedAt: Date | null;
  receivedBy: string | null;
  createdAt: Date;
}

export interface IntakeEventInput {
  intakeId: string;
  actorUserId: string | null;
  eventType: string;
  fromStatus: IntakeStatus | null;
  toStatus: IntakeStatus | null;
  reason: string | null;
}

export interface IntakeQuestion {
  id: string;
  question: string;
  askedAt: Date;
  answer: string | null;
  answeredAt: Date | null;
}

export interface IntakeHistoryEntry {
  eventType: string;
  fromStatus: IntakeStatus | null;
  toStatus: IntakeStatus | null;
  reason: string | null;
  createdAt: Date;
}

export interface IntakeRepository {
  /** Whether the shelter exists and takes new intake requests. */
  shelterAccepts(tx: Tx, shelterId: string): Promise<boolean>;
  /**
   * Saves a Submitted request for the User. Returns null when the found time
   * lies in the future of the shelter's time zone.
   */
  insert(
    tx: Tx,
    userId: string,
    submission: IntakeSubmission,
    policyVersionId: string | null,
  ): Promise<string | null>;
  addEvent(tx: Tx, event: IntakeEventInput): Promise<void>;
  /** The newest question, answered or not. */
  latestQuestion(tx: Tx, intakeId: string): Promise<IntakeQuestion | null>;
  addQuestion(
    tx: Tx,
    intakeId: string,
    question: string,
    askedBy: string,
  ): Promise<string>;
  /** Saves the answer only while that question of that request is still open. */
  answerQuestion(
    tx: Tx,
    intakeId: string,
    questionId: string,
    answer: string,
  ): Promise<boolean>;
  lockById(tx: Tx, id: string): Promise<IntakeRecord | null>;
  /** Sets the status only if it is still `expected`. */
  updateStatus(
    tx: Tx,
    id: string,
    expected: IntakeStatus,
    to: IntakeStatus,
    extra: { reason?: string | null; receivedBy?: string | null },
  ): Promise<boolean>;
  petOf(tx: Tx, intakeId: string): Promise<string | null>;
}

export interface IntakeListItem {
  id: string;
  kind: IntakeKind;
  status: IntakeStatus;
  animalName: string;
  simulated: boolean;
  createdAt: Date;
}

export interface IntakeDetail extends IntakeListItem {
  policy: { version: number; content: string } | null;
  shelterId: string;
  shelterName: string;
  timezone: string;
  species: IntakeRecord["species"];
  description: string | null;
  carerName: string | null;
  surrenderReason: string | null;
  foundAt: Date | null;
  foundLocation: string | null;
  identifyingFeatures: string | null;
  observedCondition: string | null;
  history: IntakeHistoryEntry[];
  questions: IntakeQuestion[];
  statusReason: string | null;
  receivedAt: Date | null;
  petId: string | null;
}

export interface IntakeShelterOption {
  id: string;
  name: string;
  hasIntakePolicy: boolean;
}

/** Reads, filtered by owner or shelter in SQL. */
export interface IntakeReader {
  /** Shelters that take new intake requests, for the submission form. */
  listShelters(): Promise<IntakeShelterOption[]>;
  listForUser(userId: string): Promise<IntakeListItem[]>;
  listForShelters(shelterIds: readonly string[]): Promise<IntakeListItem[]>;
  getForUser(id: string, userId: string): Promise<IntakeDetail | null>;
  getForShelters(
    id: string,
    shelterIds: readonly string[],
  ): Promise<IntakeDetail | null>;
}

export interface IntakeDeps {
  policies: Pick<ShelterPolicyReader, "current">;
  run: TransactionRunner;
  repo: IntakeRepository;
  reader: IntakeReader;
  pets: PetIntakeContract;
  appointments: AppointmentLifecycle;
  notifications: NotificationPort;
  clock: Clock;
}
