"use client";

import { Text } from "@/components/text";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type Props = { title: string; showCreateError: boolean };

export function WorkspaceEmpty({ title, showCreateError }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <Text as="h2" variant="heading">
            {title}
          </Text>
        </CardTitle>
        <CardDescription>
          Agrega un trabajo y estima las horas para calcular su costo.
        </CardDescription>
      </CardHeader>
      {showCreateError && (
        <CardContent>
          <Text variant="error">No se pudo crear la propuesta. Inténtalo nuevamente.</Text>
        </CardContent>
      )}
    </Card>
  );
}
