import { describe, expect, it } from "vitest";
import { editorCopy } from "./editor";
import { itemsCopy } from "./items";
import { sidebarCopy } from "./sidebar";
import { totalsCopy } from "./totals";
import { trialCopy } from "./trial";
import { workspaceCopy } from "./workspace";

describe("copy de propuestas", () => {
  it("define los textos del workspace", () => {
    expect(workspaceCopy).toEqual({
      logout: "Cerrar sesión",
      logoutError: "No se pudo cerrar la sesión.",
      pageDescription: "Crea, edita y revisa tus propuestas por horas.",
      emptyDescription: "Crea una propuesta desde la barra lateral para comenzar a cotizar.",
      createError: "No se pudo crear la propuesta. Inténtalo nuevamente.",
      emptyTitleSelect: "Selecciona una propuesta o crea una nueva",
      emptyTitleCreate: "Crea una propuesta",
    });
  });

  it("define los textos de la barra lateral", () => {
    expect(sidebarCopy.toggle.expanded).toBe("Plegar barra lateral");
    expect(sidebarCopy.toggle.collapsed).toBe("Desplegar barra lateral");
    expect(sidebarCopy.creating).toBe("Creando…");
    expect(sidebarCopy.listLabel).toBe("Lista de propuestas");
    expect(sidebarCopy.empty).toBe("Todavía no hay propuestas.");
    expect(sidebarCopy.openMobile).toBe("Abrir propuestas");
  });

  it("define los textos del editor y sus errores", () => {
    expect(editorCopy.eyebrow).toBe("Propuesta");
    expect(editorCopy.pageDescription).toBe(
      "Completa los datos, ajusta los ítems y revisa los totales.",
    );
    expect(editorCopy.delete).toEqual({
      button: "Eliminar propuesta",
      title: "¿Eliminar esta propuesta?",
      description: "Se eliminarán también sus ítems. Esta acción no se puede deshacer.",
      confirm: "Eliminar",
    });
    expect(editorCopy.header).toEqual({
      title: "Título",
      editTitle: "Editar título",
      data: "Datos de la propuesta",
      dataDescription: "Datos del solicitante y descripción de la propuesta.",
      applicant: "Solicitante",
      description: "Descripción",
    });
    expect(editorCopy.save).toEqual({
      saved: "Guardado",
      saving: "Guardando",
      error: "Error",
      retry: "Reintentar",
    });
    expect(editorCopy.errors).toEqual({
      deleteFailed: "No se pudo eliminar la propuesta. Inténtalo nuevamente.",
      addItemFailed: "No se pudo añadir el ítem. Inténtalo nuevamente.",
      removeItemFailed: "No se pudo quitar el ítem. El contenido sigue disponible para reintentar.",
      saveFailed: "No se guardaron los cambios. El texto editado sigue aquí; puedes reintentar.",
    });
  });

  it("describe ítems y etiqueta el botón de quitar", () => {
    expect(itemsCopy.heading).toBe("Ítems");
    expect(itemsCopy.add).toBe("Añadir ítem");
    expect(itemsCopy.total).toBe("Total de ítems");
    expect(itemsCopy.columns).toEqual({
      work: "Trabajo",
      hours: "Horas",
      rate: "Valor hora",
      cost: "Costo",
      remove: "Quitar",
    });
    expect(itemsCopy.remove).toBe("Quitar ítem");
    expect(itemsCopy.removeLabel(" Diseño ")).toBe("Quitar ítem: Diseño");
    expect(itemsCopy.removeLabel(null)).toBe("Quitar ítem: sin descripción");
    expect(itemsCopy.removeLabel("   ")).toBe("Quitar ítem: sin descripción");
  });

  it("describe totales y formatea las etiquetas de impuestos", () => {
    expect(totalsCopy.heading).toBe("Totales");
    expect(totalsCopy.documentType).toEqual({
      label: "Tipo de documento",
      invoice: "Factura",
      receipt: "Boleta de honorarios",
    });
    expect(totalsCopy.amountBasis).toEqual({
      label: "Base del monto",
      net: "Neto",
      total: "Total con IVA",
      gross: "Bruto",
      liquid: "Líquido",
    });
    expect(totalsCopy.taxYear).toBe("Año de tasas");
    expect(totalsCopy.rows.vat("19")).toBe("IVA (19%)");
    expect(totalsCopy.rows.withholding("10")).toBe("Retención (10%)");
    expect({
      net: totalsCopy.rows.net,
      total: totalsCopy.rows.total,
      gross: totalsCopy.rows.gross,
      liquid: totalsCopy.rows.liquid,
    }).toEqual({ net: "Neto", total: "Total", gross: "Bruto", liquid: "Líquido" });
  });

  it("define el texto del modo prueba", () => {
    expect(trialCopy.banner).toBe("Modo prueba: nada de lo que hagas se guardará.");
  });
});
