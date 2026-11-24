# Issue 001: Editor de propuestas e ítems con autoguardado

## Objetivo

Entregar el flujo monousuario completo para crear, consultar, editar y eliminar propuestas con sus ítems, desde la API Laravel hasta la interfaz Next.js.

## Incluye

- Endpoint/API para listar propuestas por última modificación, crear, consultar, actualizar y eliminar.
- Persistencia de propuesta e ítems; eliminación definitiva con confirmación en la UI.
- Barra lateral colapsable con lista y botón **Nueva propuesta**.
- Editor con título, cabecera plegable (Solicitante, Correo, Descripción) y tabla editable de ítems.
- La propuesta se crea con título **Nueva propuesta** y una fila vacía. Esta fila se puede guardar incompleta.
- Configuración global de tarifa base: copiar su valor a la propuesta nueva y a los ítems nuevos; preservar tarifas de propuestas existentes.
- Autoguardado con estados visibles de guardando, guardado y error.
- Costo por ítem = horas × valor hora. Valores mostrados en CLP sin decimales.

## Criterios de aceptación verificables

1. Al pulsar **Nueva propuesta**, la API persiste una propuesta nueva y la UI la abre con el título indicado, una cabecera plegada y una fila vacía.
2. La propuesta puede guardarse con Solicitante y Descripción vacíos; Correo es opcional y se rechaza si tiene formato inválido.
3. Al editar título, cabecera o un ítem, la UI muestra guardando y luego guardado al persistir. Si la API falla, muestra error y permite reintentar sin descartar los cambios locales.
4. Los ítems se pueden añadir, editar y quitar. Trabajo debe contener texto; Horas estimadas deben ser enteras y mayores que cero; Valor hora debe ser mayor que cero.
5. Un ítem vacío o incompleto permanece guardado y su costo no se incluye en los totales. Al completar todos los campos, aparece su costo y suma a los totales.
6. Una propuesta nueva recibe la tarifa base configurada. Al cambiar esa configuración, una propuesta existente conserva su tarifa; una propuesta nueva usa el nuevo valor.
7. La lista muestra propuestas ordenadas por modificación más reciente. El borrado pide confirmación y, confirmado, desaparece de la lista y de la API.
8. Los cambios se prueban primero con TDD. El issue incluye pruebas API/feature para persistencia y validación, pruebas de UI para edición/autoguardado y una prueba del cálculo visible por ítem.
9. Un test e2e de Playwright recorre el flujo principal: crear una propuesta, completar y guardar un ítem, y verificar el costo tras el autoguardado. El test guarda una captura de pantalla como evidencia en `artifacts/e2e/issue-001-editor.png`.

## Casos de prueba de cálculo

| Caso | Entrada | Resultado esperado |
| --- | --- | --- |
| Costo básico | 3 horas × $20.000/h | Costo del ítem: $60.000 CLP |
| Total de dos ítems válidos | 3 horas × $20.000/h; 2 horas × $15.000/h | Costos $60.000 y $30.000; subtotal $90.000 CLP |
| Ítem incompleto | Trabajo informado, horas o valor hora ausente | Ítem guardado como incompleto; costo no calculado ni incluido en el subtotal |
| Horas inválidas | 1,5 horas o 0 horas | API/UI rechazan el valor; no se calcula costo |

## Fuera de este issue

Totales de IVA/retención, búsqueda, estados, PDF, autenticación y administración de tasas.
