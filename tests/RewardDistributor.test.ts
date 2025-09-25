import { describe, it, expect, beforeEach } from "vitest";
import { uintCV } from "@stacks/transactions";

const ERR_NOT_AUTHORIZED = 100;
const ERR_INVALID_GOAL = 101;
const ERR_INVALID_STEPS = 102;
const ERR_ALREADY_CLAIMED = 103;
const ERR_CHEAT_DETECTED = 104;
const ERR_INVALID_STREAK = 105;
const ERR_TOKEN_TRANSFER_FAILED = 106;
const ERR_ORACLE_NOT_VERIFIED = 107;
const ERR_GOAL_NOT_SET = 108;
const ERR_INVALID_TIMESTAMP = 109;
const ERR_USER_NOT_REGISTERED = 110;
const ERR_INVALID_REWARD_RATE = 111;
const ERR_INVALID_BONUS_MULTIPLIER = 112;
const ERR_INVALID_MAX_STREAK = 113;
const ERR_INVALID_MIN_STEPS = 114;
const ERR_INVALID_MAX_STEPS = 115;
const ERR_INVALID_ANTI_CHEAT_THRESHOLD = 116;
const ERR_REWARD_CALC_OVERFLOW = 117;
const ERR_NFT_MINT_FAILED = 118;
const ERR_INVALID_MILESTONE = 119;
const ERR_INVALID_DAY = 120;

interface StreakInfo {
  currentStreak: number;
  lastClaimDay: number;
}

interface Result<T> {
  ok: boolean;
  value: T;
}

class RewardDistributorMock {
  state: {
    baseRewardRate: number;
    streakBonusMultiplier: number;
    maxStreakBonus: number;
    minDailySteps: number;
    maxDailySteps: number;
    antiCheatThreshold: number;
    oracleContract: string | null;
    tokenContract: string | null;
    goalSetterContract: string | null;
    userRegistryContract: string | null;
    nftContract: string | null;
    userStreaks: Map<string, StreakInfo>;
    dailyClaims: Map<string, boolean>;
    verifiedSteps: Map<string, number>;
  } = {
    baseRewardRate: 1000000,
    streakBonusMultiplier: 100000,
    maxStreakBonus: 10,
    minDailySteps: 5000,
    maxDailySteps: 50000,
    antiCheatThreshold: 20000,
    oracleContract: null,
    tokenContract: null,
    goalSetterContract: null,
    userRegistryContract: null,
    nftContract: null,
    userStreaks: new Map(),
    dailyClaims: new Map(),
    verifiedSteps: new Map(),
  };
  blockHeight: number = 0;
  caller: string = "ST1TEST";
  registeredUsers: Set<string> = new Set(["ST1TEST"]);
  mintedTokens: Array<{ amount: number; to: string }> = [];
  mintedNfts: Array<{ to: string; meta: string }> = [];

  constructor() {
    this.reset();
  }

  reset() {
    this.state = {
      baseRewardRate: 1000000,
      streakBonusMultiplier: 100000,
      maxStreakBonus: 10,
      minDailySteps: 5000,
      maxDailySteps: 50000,
      antiCheatThreshold: 20000,
      oracleContract: null,
      tokenContract: null,
      goalSetterContract: null,
      userRegistryContract: null,
      nftContract: null,
      userStreaks: new Map(),
      dailyClaims: new Map(),
      verifiedSteps: new Map(),
    };
    this.blockHeight = 0;
    this.caller = "ST1TEST";
    this.registeredUsers = new Set(["ST1TEST"]);
    this.mintedTokens = [];
    this.mintedNfts = [];
  }

  setBaseRewardRate(newRate: number): Result<boolean> {
    if (newRate <= 0) return { ok: false, value: false };
    this.state.baseRewardRate = newRate;
    return { ok: true, value: true };
  }

  setStreakBonusMultiplier(newMulti: number): Result<boolean> {
    if (newMulti <= 0) return { ok: false, value: false };
    this.state.streakBonusMultiplier = newMulti;
    return { ok: true, value: true };
  }

  setMaxStreakBonus(newMax: number): Result<boolean> {
    if (newMax <= 0) return { ok: false, value: false };
    this.state.maxStreakBonus = newMax;
    return { ok: true, value: true };
  }

  setMinDailySteps(newMin: number): Result<boolean> {
    if (newMin <= 0) return { ok: false, value: false };
    this.state.minDailySteps = newMin;
    return { ok: true, value: true };
  }

  setMaxDailySteps(newMax: number): Result<boolean> {
    if (newMax <= this.state.minDailySteps) return { ok: false, value: false };
    this.state.maxDailySteps = newMax;
    return { ok: true, value: true };
  }

  setAntiCheatThreshold(newThresh: number): Result<boolean> {
    if (newThresh <= 0) return { ok: false, value: false };
    this.state.antiCheatThreshold = newThresh;
    return { ok: true, value: true };
  }

  setOracleContract(contract: string): Result<boolean> {
    this.state.oracleContract = contract;
    return { ok: true, value: true };
  }

  setTokenContract(contract: string): Result<boolean> {
    this.state.tokenContract = contract;
    return { ok: true, value: true };
  }

  setGoalSetterContract(contract: string): Result<boolean> {
    this.state.goalSetterContract = contract;
    return { ok: true, value: true };
  }

  setUserRegistryContract(contract: string): Result<boolean> {
    this.state.userRegistryContract = contract;
    return { ok: true, value: true };
  }

  setNftContract(contract: string): Result<boolean> {
    this.state.nftContract = contract;
    return { ok: true, value: true };
  }

  submitSteps(steps: number, day: number, timestamp: number): Result<boolean> {
    if (steps < this.state.minDailySteps || steps > this.state.maxDailySteps) return { ok: false, value: false };
    if (day <= 0) return { ok: false, value: false };
    if (timestamp < this.blockHeight) return { ok: false, value: false };
    const key = `${this.caller}-${day}`;
    this.state.verifiedSteps.set(key, steps);
    return { ok: true, value: true };
  }

  claimReward(day: number): Result<number> {
    if (!this.registeredUsers.has(this.caller)) return { ok: false, value: ERR_USER_NOT_REGISTERED };
    const claimKey = `${this.caller}-${day}`;
    if (this.state.dailyClaims.get(claimKey)) return { ok: false, value: ERR_ALREADY_CLAIMED };
    const stepsKey = `${this.caller}-${day}`;
    const steps = this.state.verifiedSteps.get(stepsKey);
    if (steps === undefined) return { ok: false, value: ERR_INVALID_STEPS };
    const goal = 10000;
    if (goal < this.state.minDailySteps) return { ok: false, value: ERR_INVALID_GOAL };
    if (steps < goal) return { ok: false, value: ERR_INVALID_STEPS };
    const prevStepsKey = `${this.caller}-${day - 1}`;
    const prevSteps = this.state.verifiedSteps.get(prevStepsKey) || 0;
    if (steps + prevSteps > this.state.antiCheatThreshold) return { ok: false, value: ERR_CHEAT_DETECTED };
    const streakInfo = this.state.userStreaks.get(this.caller) || { currentStreak: 0, lastClaimDay: 0 };
    const newStreak = day === streakInfo.lastClaimDay + 1 ? streakInfo.currentStreak + 1 : 1;
    if (newStreak > this.state.maxStreakBonus) return { ok: false, value: ERR_INVALID_STREAK };
    const base = steps * this.state.baseRewardRate;
    const bonus = newStreak * this.state.streakBonusMultiplier;
    const reward = base + bonus;
    if (reward <= 0) return { ok: false, value: ERR_REWARD_CALC_OVERFLOW };
    this.mintedTokens.push({ amount: reward, to: this.caller });
    this.state.dailyClaims.set(claimKey, true);
    this.state.userStreaks.set(this.caller, { currentStreak: newStreak, lastClaimDay: day });
    if (newStreak === 30) {
      this.mintedNfts.push({ to: this.caller, meta: "30-day-streak" });
    }
    return { ok: true, value: reward };
  }

  getUserStreak(user: string): StreakInfo | null {
    return this.state.userStreaks.get(user) || null;
  }

  getVerifiedSteps(user: string, day: number): number | null {
    const key = `${user}-${day}`;
    return this.state.verifiedSteps.get(key) || null;
  }

  hasClaimed(user: string, day: number): boolean {
    const key = `${user}-${day}`;
    return this.state.dailyClaims.get(key) || false;
  }
}

describe("RewardDistributor", () => {
  let contract: RewardDistributorMock;

  beforeEach(() => {
    contract = new RewardDistributorMock();
    contract.reset();
  });

  it("sets base reward rate successfully", () => {
    const result = contract.setBaseRewardRate(2000000);
    expect(result.ok).toBe(true);
    expect(contract.state.baseRewardRate).toBe(2000000);
  });

  it("rejects invalid base reward rate", () => {
    const result = contract.setBaseRewardRate(0);
    expect(result.ok).toBe(false);
  });

  it("submits steps successfully", () => {
    const result = contract.submitSteps(10000, 1, 100);
    expect(result.ok).toBe(true);
    expect(contract.getVerifiedSteps("ST1TEST", 1)).toBe(10000);
  });

  it("rejects invalid steps submission", () => {
    const result = contract.submitSteps(4000, 1, 100);
    expect(result.ok).toBe(false);
  });

  it("detects cheat and rejects claim", () => {
    contract.submitSteps(15000, 1, 100);
    contract.submitSteps(15000, 2, 101);
    const result = contract.claimReward(2);
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_CHEAT_DETECTED);
  });

  it("rejects claim for unregistered user", () => {
    contract.caller = "ST2FAKE";
    contract.registeredUsers = new Set();
    const result = contract.claimReward(1);
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_USER_NOT_REGISTERED);
  });

  it("rejects already claimed day", () => {
    contract.submitSteps(10000, 1, 100);
    contract.claimReward(1);
    const result = contract.claimReward(1);
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_ALREADY_CLAIMED);
  });

  it("rejects claim without verified steps", () => {
    const result = contract.claimReward(1);
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_INVALID_STEPS);
  });

  it("rejects claim below goal", () => {
    contract.submitSteps(9000, 1, 100);
    const result = contract.claimReward(1);
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_INVALID_STEPS);
  });

  it("rejects streak exceeding max", () => {
    contract.state.maxStreakBonus = 1;
    contract.submitSteps(10000, 1, 100);
    contract.submitSteps(10000, 2, 101);
    contract.claimReward(1);
    const result = contract.claimReward(2);
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_INVALID_STREAK);
  });

  it("uses Clarity types for parameters", () => {
    const day = uintCV(1);
    expect(day.value).toEqual(BigInt(1));
  });
});