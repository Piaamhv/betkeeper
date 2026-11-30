export const BET_DIRECTIONS = [
  "increase",
  "decrease",
  "reach",
  "stay_below",
] as const;

export type BetDirection = (typeof BET_DIRECTIONS)[number];

export const BET_STATUSES = [
  "open",
  "due",
  "scored",
  "kept",
  "missed",
  "inconclusive",
  "iterating",
  "killed",
] as const;

export type BetStatus = (typeof BET_STATUSES)[number];

export const VERDICTS = ["kept", "missed", "inconclusive"] as const;
export type VerdictResult = (typeof VERDICTS)[number];

export const CLOSE_ACTIONS = ["continue", "iterate", "kill"] as const;
export type CloseAction = (typeof CLOSE_ACTIONS)[number];

export type EvidenceEntry = {
  at: string;
  note: string;
  value?: number;
  source?: string;
};

export type BetVerdict = {
  at: string;
  result: VerdictResult;
  rationale: string;
  observedValue?: number;
};

export type Bet = {
  id: string;
  title: string;
  hypothesis: string;
  metric: string;
  direction: BetDirection;
  threshold: string;
  thresholdValue?: number;
  baseline?: string;
  killCriterion: string;
  reviewAt: string;
  timezone: string;
  owner: string;
  status: BetStatus;
  evidence: EvidenceEntry[];
  verdict?: BetVerdict;
  scheduleName?: string;
  createdAt: string;
  updatedAt: string;
};

export type BetStoreFile = {
  version: 1;
  bets: Bet[];
};
