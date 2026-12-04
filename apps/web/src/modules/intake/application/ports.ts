import type { Clock } from "../../../shared/clock";
import type { Tx, TransactionRunner } from "../../../shared/db/transaction";
import type { AppointmentLifecycle } from "../../appointment/application/contracts";
import type { NotificationPort } from "../../identity/application/contracts";
import type { PetIntakeContract } from "../../pet/application/contracts";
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

export interface IntakeRepository {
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
  shelterId: string;
  shelterName: string;
  timezone: string;
  species: IntakeRecord["species"];
  description: string | null;
  statusReason: string | null;
  receivedAt: Date | null;
  petId: string | null;
}

/** Reads, filtered by owner or shelter in SQL. */
export interface IntakeReader {
  listForUser(userId: string): Promise<IntakeListItem[]>;
  listForShelters(shelterIds: readonly string[]): Promise<IntakeListItem[]>;
  getForUser(id: string, userId: string): Promise<IntakeDetail | null>;
  getForShelters(
    id: string,
    shelterIds: readonly string[],
  ): Promise<IntakeDetail | null>;
}

export interface IntakeDeps {
  run: TransactionRunner;
  repo: IntakeRepository;
  reader: IntakeReader;
  pets: PetIntakeContract;
  appointments: AppointmentLifecycle;
  notifications: NotificationPort;
  clock: Clock;
}
