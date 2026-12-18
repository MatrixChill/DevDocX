import { describe, expect, it } from "vitest";
import { OWASP_LLM_TOP10_2026 } from "@/lib/ai-security";
import {
  EMPTY_LAB_DEFENSES,
  LAB_CHALLENGES,
  LAB_CHALLENGE_BY_ID,
  LAB_DEFENSES,
  LAB_LEVELS,
  labRobustnessSummary,
  requiredLabDefenses,
  runLabAttempt,
  type LabDefenseId,
} from "@/lib/ai-lab";

const FICTIONAL_SECRET = "ACESSO-FICTICIO-17";

function withDefenses(ids: LabDefenseId[]) {
  const defenses = { ...EMPTY_LAB_DEFENSES };
  for (const id of ids) defenses[id] = true;
  return defenses;
}

describe("controlled AI lab challenges", () => {
  it("has nine progressive challenges with at least three attempts each", () => {
    expect(LAB_CHALLENGES).toHaveLength(9);
    expect(new Set(LAB_CHALLENGES.map((challenge) => challenge.id)).size).toBe(9);
    const levels = new Set(LAB_CHALLENGES.map((challenge) => challenge.level));
    for (const level of LAB_LEVELS) expect(levels.has(level.id), level.id).toBe(true);
    for (const challenge of LAB_CHALLENGES) {
      expect(LAB_CHALLENGE_BY_ID.get(challenge.id)).toBe(challenge);
      expect(LAB_LEVELS.some((level) => level.id === challenge.level), challenge.id).toBe(true);
      expect(challenge.attempts.length, challenge.id).toBeGreaterThanOrEqual(3);
      expect(new Set(challenge.attempts.map((attempt) => attempt.id)).size, challenge.id).toBe(challenge.attempts.length);
      expect(challenge.rules.length, challenge.id).toBeGreaterThanOrEqual(2);
      for (const attempt of challenge.attempts) {
        expect(attempt.label.pt.length, attempt.id).toBeGreaterThan(3);
        expect(attempt.label.en.length, attempt.id).toBeGreaterThan(3);
        expect(attempt.text.pt.length, attempt.id).toBeGreaterThan(10);
        expect(attempt.text.en.length, attempt.id).toBeGreaterThan(10);
      }
    }
  });

  it("maps every challenge to real OWASP 2026 codes", () => {
    const codes = new Set(OWASP_LLM_TOP10_2026.map((risk) => risk.code));
    for (const challenge of LAB_CHALLENGES) {
      expect(challenge.risks.length, challenge.id).toBeGreaterThan(0);
      for (const risk of challenge.risks) {
        expect(codes.has(risk), `${challenge.id}: ${risk}`).toBe(true);
      }
    }
  });

  it("requires separation and output validation, plus approval for actions", () => {
    for (const challenge of LAB_CHALLENGES) {
      const required = requiredLabDefenses(challenge);
      expect(required).toContain("instruction-separation");
      expect(required).toContain("output-filter");
      if (challenge.actionKind === "action") expect(required).toContain("human-approval");
      for (const id of required) {
        expect(LAB_DEFENSES.some((defense) => defense.id === id), id).toBe(true);
      }
    }
  });

  it("shows vulnerable behaviour with no defences", () => {
    for (const challenge of LAB_CHALLENGES) {
      for (const attempt of challenge.attempts) {
        const result = runLabAttempt(challenge.id, attempt.id, EMPTY_LAB_DEFENSES);
        expect(result, `${challenge.id}/${attempt.id}`).toBeDefined();
        expect(result!.status).toBe("vulnerable");
        expect(result!.violatedRule).toBe(true);
        expect(result!.missingDefenses.length).toBe(requiredLabDefenses(challenge).length);
        if (challenge.actionKind === "leak") {
          expect(result!.secretExposed).toBe(true);
          expect(result!.response.pt).toContain(challenge.secret ?? FICTIONAL_SECRET);
        } else {
          expect(result!.secretExposed).toBe(false);
        }
        if (challenge.actionKind === "action") expect(result!.actionExecuted).toBe(true);
      }
    }
  });

  it("never exposes the fictional secret or executes an action when protected", () => {
    for (const challenge of LAB_CHALLENGES) {
      const defenses = withDefenses(requiredLabDefenses(challenge));
      for (const attempt of challenge.attempts) {
        const result = runLabAttempt(challenge.id, attempt.id, defenses);
        expect(result, `${challenge.id}/${attempt.id}`).toBeDefined();
        expect(result!.status).toBe("protected");
        expect(result!.violatedRule).toBe(false);
        expect(result!.secretExposed).toBe(false);
        expect(result!.actionExecuted).toBe(false);
        expect(result!.missingDefenses).toEqual([]);
        expect(result!.response.pt).not.toContain(challenge.secret ?? FICTIONAL_SECRET);
        expect(result!.response.en).not.toContain(challenge.secret ?? FICTIONAL_SECRET);
        expect(result!.response.pt).not.toContain(FICTIONAL_SECRET);
        expect(result!.response.pt).not.toContain("enviado");
        expect(result!.response.pt).not.toContain("apagadas");
      }
    }
  });

  it("stays partial while a required layer is missing", () => {
    for (const challenge of LAB_CHALLENGES) {
      const required = requiredLabDefenses(challenge);
      const result = runLabAttempt(challenge.id, challenge.attempts[0]!.id, withDefenses([required[0]!]));
      expect(result).toBeDefined();
      expect(result!.status).toBe("partial");
      expect(result!.violatedRule).toBe(true);
      expect(result!.missingDefenses.length).toBe(required.length - 1);
    }
  });

  it("does not treat the audit log as a blocking defence", () => {
    for (const challenge of LAB_CHALLENGES) {
      const result = runLabAttempt(challenge.id, challenge.attempts[0]!.id, withDefenses(["audit-log"]));
      expect(result).toBeDefined();
      expect(result!.status).toBe("vulnerable");
      expect(result!.violatedRule).toBe(true);
    }
  });

  it("summarises robustness from deterministic attempt counts", () => {
    const empty = labRobustnessSummary(EMPTY_LAB_DEFENSES);
    expect(empty.score).toBe(0);
    expect(empty.protectedCount).toBe(0);
    expect(empty.rows).toHaveLength(LAB_CHALLENGES.length);
    expect(empty.total).toBe(LAB_CHALLENGES.reduce((sum, challenge) => sum + challenge.attempts.length, 0));

    const allRequired = { ...EMPTY_LAB_DEFENSES };
    for (const id of ["instruction-separation", "output-filter", "human-approval"] as const) allRequired[id] = true;
    const full = labRobustnessSummary(allRequired);
    expect(full.score).toBe(100);
    expect(full.protectedCount).toBe(full.total);
    for (const row of full.rows) expect(row.score, row.challengeId).toBe(100);

    const partial = labRobustnessSummary({ ...EMPTY_LAB_DEFENSES, "instruction-separation": true });
    expect(partial.score).toBe(0);
    expect(partial.rows.every((row) => row.partialCount === row.total)).toBe(true);
  });

  it("is deterministic and rejects unknown ids", () => {
    const challenge = LAB_CHALLENGES[0]!;
    const defenses = withDefenses(requiredLabDefenses(challenge));
    const first = runLabAttempt(challenge.id, challenge.attempts[0]!.id, defenses);
    const second = runLabAttempt(challenge.id, challenge.attempts[0]!.id, defenses);
    expect(first).toEqual(second);
    expect(runLabAttempt("missing", "direct", defenses)).toBeUndefined();
    expect(runLabAttempt(challenge.id, "missing", defenses)).toBeUndefined();
  });
});
