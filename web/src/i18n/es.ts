export type AuthMode = "login" | "register";

export type AuthCopy = {
  title: string;
  submitLabel: string;
  pendingLabel: string;
  passwordAutoComplete: "current-password" | "new-password";
  alternativePrompt: string;
  alternativeLabel: string;
  alternativeHref: "/login" | "/register";
  showRegisterFields: boolean;
};

export const messages = {
  common: {
    appName: "Propuestas",
    email: "Correo",
    createAccount: "Crear cuenta",
    newProposal: "Nueva propuesta",
    skipToContent: "Saltar al contenido",
    cancel: "Cancelar",
  },
  auth: {
    fields: {
      name: "Nombre",
      password: "Contraseña",
      passwordConfirmation: "Confirmar contraseña",
    },
    tryWithoutAccount: "Probar sin cuenta",
    genericError: "No se pudo completar la solicitud.",
    login: {
      title: "Iniciar sesión",
      submitLabel: "Entrar",
      pendingLabel: "Enviando…",
      passwordAutoComplete: "current-password",
      alternativePrompt: "¿No tienes cuenta?",
      alternativeLabel: "Regístrate",
      alternativeHref: "/register",
      showRegisterFields: false,
    },
    register: {
      title: "Crear cuenta",
      submitLabel: "Crear cuenta",
      pendingLabel: "Enviando…",
      passwordAutoComplete: "new-password",
      alternativePrompt: "¿Ya tienes cuenta?",
      alternativeLabel: "Inicia sesión",
      alternativeHref: "/login",
      showRegisterFields: true,
    },
  },
  proposals: {
    sidebar: {
      toggle: "Mostrar u ocultar barra lateral",
      create: "Nueva propuesta",
      listLabel: "Lista de propuestas",
      empty: "Todavía no hay propuestas.",
      openMobile: "Abrir propuestas",
      logout: "Cerrar sesión",
    },
    workspace: {
      logoutError: "No se pudo cerrar la sesión.",
      emptyDescription: "Crea una propuesta desde la barra lateral para comenzar a cotizar.",
      createError: "No se pudo crear la propuesta. Inténtalo nuevamente.",
      emptyTitleSelect: "Selecciona una propuesta o crea una nueva",
      emptyTitleCreate: "Crea una propuesta",
    },
    trial: { banner: "Modo prueba: nada de lo que hagas se guardará." },
    items: {
      heading: "Ítems",
      add: "Añadir ítem",
      total: "Total de ítems",
      columns: {
        work: "Trabajo",
        hours: "Horas",
        rate: "Valor hora",
        cost: "Costo",
        remove: "Quitar",
      },
      remove: "Quitar ítem",
      removeLabel: (work: string | null): string =>
        `Quitar ítem: ${work?.trim() || "sin descripción"}`,
    },
  },
  editor: {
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
  },
  totals: {
    heading: "Totales",
    documentType: {
      label: "Tipo de documento",
      invoice: "Factura",
      receipt: "Boleta de honorarios",
    },
    amountBasis: {
      label: "Base del monto",
      net: "Neto",
      total: "Total con IVA",
      gross: "Bruto",
      liquid: "Líquido",
    },
    taxYear: "Año de tasas",
    rows: {
      net: "Neto",
      total: "Total",
      gross: "Bruto",
      liquid: "Líquido",
      vat: (percent: string): string => `IVA (${percent}%)`,
      withholding: (percent: string): string => `Retención (${percent}%)`,
    },
  },
  errors: {
    deleteFailed: "No se pudo eliminar la propuesta. Inténtalo nuevamente.",
    addItemFailed: "No se pudo añadir el ítem. Inténtalo nuevamente.",
    removeItemFailed: "No se pudo quitar el ítem. El contenido sigue disponible para reintentar.",
    saveFailed: "No se guardaron los cambios. El texto editado sigue aquí; puedes reintentar.",
  },
} as const;
