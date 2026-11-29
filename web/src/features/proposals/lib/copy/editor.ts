export const editorCopy = {
  eyebrow: "Propuesta",
  pageDescription: "Completa los datos, ajusta los ítems y revisa los totales.",
  delete: {
    button: "Eliminar propuesta",
    title: "¿Eliminar esta propuesta?",
    description: "Se eliminarán también sus ítems. Esta acción no se puede deshacer.",
    confirm: "Eliminar",
  },
  header: {
    title: "Título",
    editTitle: "Editar título",
    data: "Datos de la propuesta",
    dataDescription: "Datos del solicitante y descripción de la propuesta.",
    applicant: "Solicitante",
    description: "Descripción",
  },
  save: { saved: "Guardado", saving: "Guardando", error: "Error", retry: "Reintentar" },
  errors: {
    deleteFailed: "No se pudo eliminar la propuesta. Inténtalo nuevamente.",
    addItemFailed: "No se pudo añadir el ítem. Inténtalo nuevamente.",
    removeItemFailed: "No se pudo quitar el ítem. El contenido sigue disponible para reintentar.",
    saveFailed: "No se guardaron los cambios. El texto editado sigue aquí; puedes reintentar.",
  },
} as const;
