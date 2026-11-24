# PRD: Propuestas por hora

## Problema

Preparar propuestas de servicios por hora y calcular sus impuestos manualmente consume tiempo y puede producir totales inconsistentes. Se necesita una herramienta web simple para crear propuestas y mostrar claramente sus cálculos tributarios en Chile.

## Usuario

Profesional independiente en Chile que cotiza trabajos por hora para un solicitante. El primer corte es monousuario y no separa datos por cuenta.

## Alcance del primer corte

- Crear, consultar, editar y eliminar propuestas e ítems mediante una interfaz web con API Laravel.
- Barra lateral colapsable con propuestas ordenadas por última modificación y botón **Nueva propuesta**.
- Título editable; cabecera plegable con Solicitante, Correo y Descripción.
- Ítems editables con Trabajo, horas enteras, Valor hora y costo = horas × valor hora; permitir eliminar ítems.
- Valor hora inicial desde la configuración global de la aplicación; copiarlo a propuestas nuevas y conservar los valores ya copiados.
- Autoguardado con estados guardando, guardado y error. Se permiten propuestas incompletas; filas incompletas se guardan y no suman a los totales.
- Totales de Factura (neto, IVA, total) y Boleta de honorarios (bruto, retención, líquido), con montos ingresados netos/brutos o con IVA/líquidos.
- Tasas 2026–2028 sembradas en base de datos: IVA 19% para cada año; retención 15,25% en 2026, 16% en 2027 y 17% en 2028. No se editan desde la app. Cada propuesta conserva las tasas usadas.
- Mostrar CLP sin decimales; redondear al peso más cercano. El año tributario actual es el predeterminado y solo se pueden seleccionar años con tasas sembradas.

## Fuera de alcance

Registro, login, multiusuario y aislamiento de propuestas (issue posterior **multiusuario con auth**); administración de tasas desde la app; estados de propuesta, búsqueda y exportación a PDF.

## Criterios de aceptación

1. El usuario puede crear, abrir, editar y eliminar propuestas; el borrado definitivo solicita confirmación.
2. Una propuesta nueva usa el título **Nueva propuesta**, la tarifa base configurada y una fila vacía; los campos opcionales pueden quedar vacíos.
3. Los cambios se autoguardan y la interfaz comunica guardando, guardado o error; los datos persisten al recargar.
4. Un ítem válido requiere trabajo, horas enteras mayores que cero y valor hora mayor que cero; su costo es horas × valor hora. Un ítem incompleto no suma.
5. Factura y Boleta muestran los desgloses correctos según tipo, año y base elegidos; alternar tipo/base conserva los valores ingresados y recalcula.
6. Las tasas se cargan con seeders y cada propuesta conserva las tasas aplicadas; cambiar el año actualiza las tasas y cálculos de esa propuesta.
7. Líneas y totales se reconcilian en CLP con redondeo al peso más cercano.
8. Las reglas y la API tienen pruebas, el frontend pasa tipos y lint, el backend pasa análisis estático y Docker compila en CI; se aplica TDD y un check fallido bloquea integración.
