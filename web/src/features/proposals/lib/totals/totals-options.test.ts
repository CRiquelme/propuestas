import { describe, expect, it } from "vitest";
import { messages } from "@/i18n/es";
import {
  amountBasisOptions,
  documentTypeOptions,
  parseAmountBasis,
  parseDocumentType,
  parseTaxYear,
} from "./totals-options";

describe("totals-options", () => {
  it("compone las opciones de documento con el copy de totales", () => {
    expect(documentTypeOptions).toEqual([
      { value: "invoice", label: messages.totals.documentType.invoice },
      { value: "receipt", label: messages.totals.documentType.receipt },
    ]);
  });

  it("compone las opciones de base del monto con el copy de totales", () => {
    expect(amountBasisOptions).toEqual({
      invoice: [
        { value: "net", label: messages.totals.amountBasis.net },
        { value: "total", label: messages.totals.amountBasis.total },
      ],
      receipt: [
        { value: "gross", label: messages.totals.amountBasis.gross },
        { value: "liquid", label: messages.totals.amountBasis.liquid },
      ],
    });
  });

  it("interpreta los valores de los selectores sin casts en los componentes", () => {
    expect(parseDocumentType("receipt")).toBe("receipt");
    expect(parseAmountBasis("total")).toBe("total");
    expect(parseTaxYear("2027")).toBe(2027);
  });
});
