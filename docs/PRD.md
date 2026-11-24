# PRD: propuestas por hora

## Problema

Profesionales que cotizan servicios por hora necesitan preparar propuestas con rapidez y calcular correctamente sus totales e impuestos chilenos, sin hacer los cálculos a mano.

## Usuario

Profesional independiente en Chile que crea y actualiza propuestas para sus solicitantes. En el primer corte, la aplicación es monousuario: no hay registro, login ni datos separados por cuenta.

## Alcance del primer corte

- Crear, editar y eliminar propuestas e ítems mediante una interfaz web.
- Lista lateral colapsable, ordenada por última modificación, y acción **Nueva propuesta**.
- Cabecera colapsable con Solicitante, Correo y Descripción; título editable.
- Ítems con Trabajo, Horas estimadas enteras, Valor hora y costo calculado como horas × valor hora.
- Tarifa base horaria desde configuración de la aplicación. Se copia al crear propuestas e ítems; las propuestas existentes conservan sus valores.
- Autoguardado con indicadores de guardando, guardado y error. Filas vacías o incompletas se conservan y no cuentan en los totales.
- Totales para Factura (neto, IVA, total) y Boleta de honorarios (bruto, retención, líquido), con modo de importes netos/brutos o con IVA/líquidos.
- Tasas de IVA y retención para 2026–2028 cargadas en una tabla mediante seeders. No son editables desde la app. Cada propuesta guarda una copia de las tasas utilizadas.
- Moneda CLP, sin decimales; redondeo al peso más cercano.

## Fuera de alcance

- Registro, login, multiusuario y aislamiento de propuestas por usuario (issue posterior: **multiusuario con auth**).
- Administración o edición de tasas desde la interfaz.
- Estados de propuesta, búsqueda y exportación a PDF.

## Criterios de aceptación

1. Se puede crear, abrir, editar y eliminar una propuesta; el borrado solicita confirmación.
2. Los cambios en propuesta e ítems se guardan automáticamente y la interfaz informa el estado del guardado.
3. Una propuesta nueva toma la tarifa base de configuración. Cambiar la configuración no modifica propuestas ya creadas.
4. Cada ítem válido calcula costo = horas enteras × valor hora. Filas incompletas se guardan, pero no suman.
5. Solo se puede elegir un año tributario con tasas sembradas. Cambiar el año actualiza la copia de tasas de esa propuesta y sus totales; otras propuestas no cambian.
6. Factura y boleta muestran el desglose correcto para el tipo de documento y base elegidos. Cambiar esa selección conserva los valores ingresados y recalcula.
7. Los totales usan costos de ítem redondeados al peso más cercano y reconcilian con las líneas visibles.
8. Las reglas de cálculo, validaciones y API tienen pruebas; frontend pasa chequeos de tipos y lint; backend pasa análisis estático; la imagen/stack Docker compila en CI. Se trabaja con TDD y cualquier check fallido bloquea la integración.
