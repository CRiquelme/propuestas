# Issue 002: Totales tributarios con tasas sembradas

## Objetivo

Entregar de punta a punta los cálculos y controles tributarios de Factura y Boleta de honorarios, integrados con las propuestas persistidas por el issue 001.

## Incluye

- Tabla de tasas por año y seeder inicial para 2026, 2027 y 2028:

  | Año | IVA | Retención |
  | --- | ---: | ---: |
  | 2026 | 19% | 15,25% |
  | 2027 | 19% | 16% |
  | 2028 | 19% | 17% |

- API y dominio para cálculos de Factura (neto o IVA incluido) y Boleta de honorarios (bruto o líquido).
- Controles de tipo de documento, base y año tributario en la UI; presentación de los totales correspondientes.
- Guardar en cada propuesta el año y la copia de tasas usadas. La tasa de IVA aplicable se muestra directamente, sin opciones repetidas.
- Cambiar de documento o base conserva los valores por hora ingresados y recalcula. Cambiar el año carga las tasas sembradas de ese año y actualiza esa propuesta.
- En Factura con IVA incluido: neto = round(total / (1 + IVA)); IVA = total − neto. El IVA se obtiene como diferencia para que el desglose reconcilie con el total ingresado.
- Redondeo convencional al peso más cercano. Costos por ítem se redondean antes de sumar y calcular tributos.

## Criterios de aceptación verificables

1. Ejecutar los seeders deja disponibles las tasas indicadas para 2026, 2027 y 2028; la aplicación no ofrece edición de tasas.
2. Una propuesta nueva usa por defecto el año actual cuando está sembrado. El selector solo permite años existentes en la tabla; la API rechaza un año sin tasas.
3. Al guardar una propuesta se persisten año, IVA y retención aplicados. Una modificación posterior de la configuración sembrada no altera las propuestas guardadas; cambiar explícitamente el año actualiza las tasas de esa propuesta y recalcula.
4. En Factura, el modo neto suma IVA; el modo IVA incluido calcula neto = round(total / (1 + IVA)) e IVA = total − neto usando la tasa guardada. No se recalcula el IVA desde el neto. Ambos modos reconcilian con el total ingresado.
5. En Boleta, el modo bruto calcula retención y líquido; el modo líquido obtiene el bruto correspondiente y la retención. El líquido siempre es bruto menos retención redondeada.
6. Al alternar Factura/Boleta o sus bases, se conservan valores ingresados por hora y la UI refleja inmediatamente el nuevo desglose persistido.
7. Totales y líneas se muestran en CLP sin decimales; los impuestos se calculan sobre la suma de costos de ítem redondeados.
8. El issue incluye pruebas unitarias de cada regla y redondeo, pruebas API de año/tasas persistidas, y pruebas UI de selección y desglose. Se implementa con TDD.
9. Un test e2e de Playwright recorre el flujo principal: seleccionar tipo de documento, año y base, verificar los totales en la UI y su persistencia por la API. El test guarda una captura de pantalla como evidencia en `artifacts/e2e/issue-002-totales.png`.

## Casos de prueba de cálculo

Los importes son CLP. Cada porcentaje se aplica como tasa decimal; los resultados monetarios se redondean al peso más cercano.

| Caso | Entrada | Resultado esperado |
| --- | --- | --- |
| Costo base | 5 horas × $20.000/h | Costo del ítem: $100.000 |
| Factura, valor neto (2026) | Neto $100.000; IVA 19% | IVA $19.000; total $119.000 |
| Factura, IVA incluido (2026) | Total ingresado $119.000; IVA 19% | Neto $100.000; IVA $19.000; total $119.000 |
| Factura, IVA incluido con redondeo (2026) | Total ingresado $120.005; IVA 19% | Neto $100.845; IVA $19.160; total $120.005 |
| Boleta, ejemplo SII (2026) | Bruto $100.000; retención 15,25% | Retención $15.250; líquido $84.750 |
| Boleta en modo líquido (2026) | Líquido ingresado $84.750; retención 15,25% | Bruto $100.000; retención $15.250; líquido $84.750 |
| Boleta con tasa 2027 | Bruto $100.000; retención 16% | Retención $16.000; líquido $84.000 |
| Boleta con tasa 2028 | Bruto $100.000; retención 17% | Retención $17.000; líquido $83.000 |
| Redondeo convencional | Bruto $200; retención 15,25% = $30,50 | Retención redondeada a $31; líquido $169 |
| Base con varias líneas | Costos válidos $60.000 y $40.000; Factura neta 2026 | Base neta $100.000; IVA $19.000; total $119.000 |

## Fuera de este issue

Edición de tasas desde la UI, selección de años sin tasas sembradas, estados, búsqueda, PDF y autenticación.
