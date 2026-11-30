import { describe, expect, it } from "vitest";
import { totalsCopy } from "@/features/proposals/lib/copy/totals";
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
      { value: "invoice", label: totalsCopy.documentType.invoice },
      { value: "receipt", label: totalsCopy.documentType.receipt },
    ]);
  });

  it("compone las opciones de base del monto con el copy de totales", () => {
    expect(amountBasisOptions).toEqual({
      invoice: [
        { value: "net", label: totalsCopy.amountBasis.net },
        { value: "total", label: totalsCopy.amountBasis.total },
      ],
      receipt: [
        { value: "gross", label: totalsCopy.amountBasis.gross },
        { value: "liquid", label: totalsCopy.amountBasis.liquid },
      ],
    });
  });

  it("interpreta los valores de los selectores sin casts en los componentes", () => {
    expect(parseDocumentType("receipt")).toBe("receipt");
    expect(parseAmountBasis("total")).toBe("total");
    expect(parseTaxYear("2027")).toBe(2027);
  });
});
