# Issues verticales del primer corte

Los issues se implementan con TDD. Cada uno incluye API, UI y pruebas, y entrega una capacidad utilizable de extremo a extremo.

## Issue 1 — Crear una propuesta con un ítem y ver su costo (~45 min)

**Objetivo:** entregar la primera rebanada vertical para que el usuario cree una propuesta y vea un ítem calculado y guardado automáticamente. La estimación de 45 minutos presupone que el esqueleto Laravel/Next.js y la base de datos ya están levantados.

**API:** crear una propuesta vacía con valores iniciales y devolverla; actualizar y consultar su título e ítem (trabajo, horas enteras y valor hora), persistiendo y devolviendo el costo.

**UI:** acción **Nueva propuesta**, seguida de una pantalla con título inicial **Nueva propuesta**, un ítem y autoguardado con estado visible. La tarifa inicial viene de configuración; para la demo de aceptación se configura en $20.000/h.

**Pruebas:** prueba feature de Laravel que verifica persistencia y costo; test e2e Playwright de crear propuesta, completar 2 horas y comprobar costo $40.000 y estado **Guardado**. La captura de pantalla se guarda como evidencia en `artifacts/e2e/issue-001-create.png`.

**Criterios de aceptación:**

1. Al pulsar **Nueva propuesta**, la API persiste una propuesta con el título inicial **Nueva propuesta** y un ítem vacío.
2. Al ingresar el título “Diseño de landing”, trabajo “Diseño” y 2 horas, la UI autoguarda esos valores, mantiene la tarifa configurada de $20.000/h y muestra costo $40.000.
3. Al recargar, el título e ítem se cargan desde la API; el costo sigue siendo $40.000 y el estado pasa a **Guardado**.
4. El test e2e Playwright recorre el flujo principal y produce la captura indicada que muestra título, ítem, costo y estado guardado.

## Issue 2 — Editar y administrar propuestas e ítems

**Objetivo:** completar el editor monousuario con navegación, edición, autoguardado y validaciones.

**API:** listar por última modificación, consultar, actualizar y eliminar propuestas e ítems; validar correo si está informado, texto de trabajo, horas enteras positivas y valor hora positivo; aceptar borradores incompletos.

**UI:** barra lateral colapsable con botón **Nueva propuesta** y lista ordenada por modificación; editor con título editable y cabecera inicialmente plegada (Solicitante, Correo, Descripción); añadir, editar y quitar ítems; autoguardado con estados guardando/guardado/error; confirmación de borrado definitivo.

**Pruebas:** pruebas feature de API para CRUD, orden, validaciones y persistencia de filas incompletas; pruebas de componentes/flujo para edición y estados de autoguardado.

**Criterios de aceptación:**

1. La lista muestra primero la propuesta modificada más recientemente y cada elemento abre la propuesta desde la API.
2. Al editar título, cabecera o ítems, los cambios se persisten automáticamente y sobreviven a una recarga; los fallos de API muestran error sin perder el valor editado.
3. Solicitante y Descripción son opcionales; Correo es opcional y, cuando se informa, debe tener formato válido.
4. Las filas incompletas se conservan y no suman; al completar trabajo, horas y valor hora, el costo aparece como horas × valor hora.
5. Quitar un ítem lo elimina; borrar una propuesta requiere confirmación y la elimina de la lista y de la API.

## Issue 3 — Calcular totales de Factura y Boleta con tasas sembradas

**Objetivo:** mostrar el desglose tributario correcto, persistir las tasas aplicadas y permitir seleccionar entre los años configurados.

**API:** tabla de tasas y seeder con IVA 19% en 2026–2028, retención 15,25% en 2026, 16% en 2027 y 17% en 2028; API de cálculo/persistencia que guarda año, IVA y retención en cada propuesta. Rechazar años sin tasas.

**UI:** selector de tipo Factura/Boleta, año tributario y base neto/con IVA o bruto/líquido; mostrar Factura como neto, IVA y total; Boleta como bruto, retención y líquido. Al alternar tipo/base, conservar valores ingresados; cambiar el año aplica las tasas de ese año a esa propuesta.

**Pruebas:** pruebas unitarias para cálculos/redondeos, pruebas API para seeders y snapshots, y pruebas UI para cambiar tipo/base/año y validar el desglose.

**Criterios de aceptación:**

1. Los seeders dejan disponibles las tasas definidas; la interfaz no ofrece edición de tasas ni años sin configuración.
2. Factura neta agrega IVA; Factura con IVA incluido calcula neto = round(total / (1 + IVA)) e IVA = total − neto.
3. Boleta bruta calcula retención y líquido; Boleta líquida calcula bruto = round(líquido / (1 − retención)) y retención = bruto − líquido, con redondeo al peso más cercano.
4. Las tasas aplicadas quedan guardadas en la propuesta; al cambiar el año se actualiza el snapshot de esa propuesta y se recalcula.
5. El total de Factura y las magnitudes bruto/líquido de Boleta reconcilian con el importe de entrada.

**Casos de cálculo obligatorios:**

| Caso | Entrada | Resultado |
| --- | --- | --- |
| Costo | 3 h × $20.000/h | $60.000 |
| Factura neta 2026 | Neto $100.000, IVA 19% | IVA $19.000, total $119.000 |
| Factura con IVA incluido 2026 | Total $120.005, IVA 19% | Neto round($120.005 / 1,19) = $100.845; IVA = $120.005 − $100.845 = $19.160; total $120.005 |
| Boleta bruta 2026 (ejemplo SII) | Bruto $100.000, retención 15,25% | Retención $15.250, líquido $84.750 |
| Boleta líquida 2026 | Líquido $84.750, retención 15,25% | Bruto $100.000, retención $15.250 |
| Boleta bruta 2027 | Bruto $100.000, retención 16% | Retención $16.000, líquido $84.000 |
| Boleta bruta 2028 | Bruto $100.000, retención 17% | Retención $17.000, líquido $83.000 |
