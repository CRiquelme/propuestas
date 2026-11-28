"use client";

import { Text } from "@/components/text";
import { Button } from "@/components/ui/button";

type Props = {
  showLogout: boolean;
  logoutPending: boolean;
  showLogoutError: boolean;
  onLogout: () => void;
};

export function WorkspaceHeader({ showLogout, logoutPending, showLogoutError, onLogout }: Props) {
  return (
    <header className="flex flex-col gap-2">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Text variant="eyebrow">Cotizador por horas</Text>
          <Text as="h1" variant="title">
            Propuestas
          </Text>
        </div>
        {showLogout && (
          <Button variant="outline" onClick={onLogout} disabled={logoutPending}>
            Cerrar sesión
          </Button>
        )}
      </div>
      {showLogoutError && <Text variant="error">No se pudo cerrar la sesión.</Text>}
    </header>
  );
}
