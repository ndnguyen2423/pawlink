// Content types for the PawLink landing page prototype (PAW-23).
// Everything here is static, fictional, and illustrative. These types are not
// records of the pet, shelter, adoption, or intake bounded contexts.

export type Species = "dog" | "cat";

/** "small", "medium", or "large". */
export type PetSize = "small" | "medium" | "large";

/** "female" or "male". Shown as text, never as a symbol alone. */
export type PetSex = "female" | "male";

export type ImageRef = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

/**
 * An illustrative pet.
 *
 * There is no status field: every pet is presented as published and available,
 * so On Hold, Adopted, Not Ready, and waitlist states cannot be expressed.
 * There is no applicant, count, or favorite field either.
 * The collection holds 4 to 8 items and includes at least one dog and one cat.
 */
export type IllustrativePet = {
  id: string;
  name: string;
  species: Species;
  breed: string;
  ageLabel: string;
  size: PetSize;
  sex: PetSex;
  /** 1 to 3 strings of recorded temperament traits. */
  traits: readonly string[];
  /** Attributes shown as "not recorded yet". */
  unknownAttributes?: readonly string[];
  shelterId: string;
  area: string;
  portrait: ImageRef;
  /** Presentation only: backdrop color token for the card. */
  backdrop: "cream" | "pink" | "lavender" | "mint";
};

export type IllustrativeShelter = {
  id: string;
  name: string;
  area: string;
  policySummary: string;
};

export type JourneyId = "adoption" | "intake";

export type JourneyStep = {
  order: number;
  title: string;
  body: string;
  art?: ImageRef;
};

export type Journey = {
  id: JourneyId;
  heading: string;
  intro: string;
  steps: readonly JourneyStep[];
  /** Required statements shown beside the steps. */
  notes: readonly string[];
};

export type Capability = {
  id: string;
  title: string;
  summary: string;
};

export type CriterionKind = "required" | "preference";

export type MatchingExample = {
  request: string;
  interpretedCriteria: readonly { label: string; kind: CriterionKind }[];
  suggestion: {
    petId: string;
    explanation: string;
    knownFacts: readonly string[];
    unknownFacts: readonly string[];
  };
  limits: readonly string[];
};

export type FaqTopic =
  | "adoption-steps"
  | "what-to-prepare"
  | "mandatory-visit"
  | "tracking"
  | "withdrawing"
  | "intake-preparation";

export type FaqItem = {
  question: string;
  answer: string;
  topic: FaqTopic;
};

export type IllustrativeStory = {
  id: string;
  title: string;
  quote: string;
  byline: string;
  image: ImageRef;
  label: "Câu chuyện minh họa";
};

export type NoticeActionKey =
  "sign-in" | "register" | "apply" | "intake-request";

export type PrototypeNotice = {
  actionKey: NoticeActionKey;
  title: string;
  realStep: string;
  message: string;
  nextSteps?: readonly string[];
};

export type NavItem = { label: string; targetId: string };
