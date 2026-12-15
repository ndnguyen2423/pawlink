import type { Clock } from "../../../shared/clock";
import type { Tx, TransactionRunner } from "../../../shared/db/transaction";
import type { AdoptionOutcomeContract } from "../../adoption/application/contracts";
import type { NotificationPort } from "../../identity/application/contracts";
import type { IntakeGateway } from "../../intake/application/contracts";
import type { PetSummaryReader } from "../../pet/application/contracts";
import type { ShelterProfileReader } from "../../shelter/application/contracts";
import type {
  AppointmentStatus,
  AppointmentType,
  Party,
} from "../domain/appointment";

export interface AppointmentRecord {
  id: string;
  adoptionApplicationId: string | null;
  intakeRequestId: string | null;
  requestId: string;
  ownerUserId: string;
  shelterId: string;
  type: AppointmentType;
  status: AppointmentStatus;
  proposedByUserId: string;
  proposedByRole: Party;
  startsAt: Date;
  location: string;
  replacesAppointmentId: string | null;
  reason: string | null;
  absentParty: Party | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface NewAppointment {
  adoptionApplicationId: string | null;
  intakeRequestId: string | null;
  ownerUserId: string;
  shelterId: string;
  type: AppointmentType;
  proposedByUserId: string;
  proposedByRole: Party;
  startsAt: Date;
  location: string;
  replacesAppointmentId: string | null;
}

export interface AppointmentEvent {
  appointmentId: string;
  actorUserId: string | null;
  eventType: string;
  fromStatus: AppointmentStatus | null;
  toStatus: AppointmentStatus | null;
  reason: string | null;
  /** The confirmed appointment that caused this automatic change (D9-A). */
  causedByAppointmentId?: string | null;
}

export interface AppointmentRepository {
  insert(tx: Tx, a: NewAppointment): Promise<string>;
  /** Unlocked read, only to learn which request to lock first. */
  requestOf(
    tx: Tx,
    appointmentId: string,
  ): Promise<{ kind: "adoption" | "intake"; requestId: string } | null>;
  lockById(tx: Tx, id: string): Promise<AppointmentRecord | null>;
  /** Open appointments of the request, locked in id order. */
  lockOpenOfRequest(tx: Tx, requestId: string): Promise<AppointmentRecord[]>;
  hasConfirmed(
    tx: Tx,
    requestId: string,
    type: AppointmentType,
  ): Promise<boolean>;
  /** Sets the status only if it is still `expected`; false otherwise. */
  updateStatus(
    tx: Tx,
    id: string,
    expected: AppointmentStatus,
    to: AppointmentStatus,
    extra?: { reason?: string | null; absentParty?: Party | null },
  ): Promise<boolean>;
  addEvent(tx: Tx, event: AppointmentEvent): Promise<void>;
}

export interface AppointmentView extends AppointmentRecord {
  history: {
    eventType: string;
    toStatus: AppointmentStatus | null;
    reason: string | null;
    createdAt: Date;
  }[];
}

/** Reads, always filtered by the owner or the shelters in SQL. */
export interface AppointmentReader {
  forRequestOfOwner(
    requestId: string,
    ownerUserId: string,
  ): Promise<AppointmentView[]>;
  forRequestOfShelters(
    requestId: string,
    shelterIds: readonly string[],
  ): Promise<AppointmentView[]>;
}

export interface AppointmentDeps {
  run: TransactionRunner;
  repo: AppointmentRepository;
  reader: AppointmentReader;
  adoption: AdoptionOutcomeContract;
  intake: IntakeGateway;
  shelters: ShelterProfileReader;
  petSummaries: PetSummaryReader;
  notifications: NotificationPort;
  clock: Clock;
}
