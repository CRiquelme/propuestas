import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { saludo } from "@/features/salud/saludo";

export default function Home() {
  return (
    <SidebarProvider>
      <Sidebar collapsible="offcanvas">
        <SidebarHeader>
          <Button>Nueva propuesta</Button>
        </SidebarHeader>
        <SidebarContent />
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center gap-2 p-4">
          <SidebarTrigger />
          <h1 className="text-2xl font-semibold">Propuestas</h1>
        </header>
        <main className="p-4">
          <Card>
            <CardHeader>
              <CardTitle>Bienvenido</CardTitle>
            </CardHeader>
            <CardContent>{saludo("Carlos")}</CardContent>
          </Card>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
