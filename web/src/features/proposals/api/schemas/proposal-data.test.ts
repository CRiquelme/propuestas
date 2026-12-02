import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  PROPOSAL_APPLICANT_MAX,
  PROPOSAL_DESCRIPTION_MAX,
  proposalApplicantSchema,
  proposalDataFieldsSchema,
  proposalDescriptionSchema,
  proposalEmailSchema,
} from "./proposal-data";

describe("esquema de datos de propuesta", () => {
  it("acepta campos vacios o validos", () => {
    expect(
      proposalDataFieldsSchema.safeParse({
        applicant: "",
        email: "",
        description: "",
      }).success,
    ).toBe(true);
    expect(
      proposalDataFieldsSchema.safeParse({
        applicant: "Ana",
        email: "ana@example.cl",
        description: "Detalle",
      }).success,
    ).toBe(true);
  });

  it("rechaza email invalido y limites excedidos", () => {
    expect(proposalEmailSchema.safeParse("abc").success).toBe(false);
    expect(proposalApplicantSchema.safeParse("a".repeat(PROPOSAL_APPLICANT_MAX + 1)).success).toBe(
      false,
    );
    expect(
      proposalDescriptionSchema.safeParse("d".repeat(PROPOSAL_DESCRIPTION_MAX + 1)).success,
    ).toBe(false);
  });
});

describe("properties de esquemas zod proposal-data", () => {
  it("cualquier string >255 falla en applicant/email y <=255 valido pasa", () => {
    fc.assert(
      fc.property(fc.integer({ min: 256, max: 300 }), (length) => {
        const value = "a".repeat(length);
        expect(proposalApplicantSchema.safeParse(value).success).toBe(false);
        expect(proposalEmailSchema.safeParse(value).success).toBe(false);
      }),
      { numRuns: 20 },
    );
    fc.assert(
      fc.property(fc.integer({ min: 1, max: PROPOSAL_APPLICANT_MAX }), (length) => {
        expect(proposalApplicantSchema.safeParse("a".repeat(length)).success).toBe(true);
      }),
      { numRuns: 20 },
    );
  });

  it("description >5000 falla y <=5000 pasa", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: PROPOSAL_DESCRIPTION_MAX }), (length) => {
        expect(proposalDescriptionSchema.safeParse("d".repeat(length)).success).toBe(true);
      }),
      { numRuns: 15 },
    );
    fc.assert(
      fc.property(
        fc.integer({ min: PROPOSAL_DESCRIPTION_MAX + 1, max: PROPOSAL_DESCRIPTION_MAX + 40 }),
        (length) => {
          expect(proposalDescriptionSchema.safeParse("d".repeat(length)).success).toBe(false);
        },
      ),
      { numRuns: 10 },
    );
  });
});
