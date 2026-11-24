# Contexto del producto

## Propósito

Herramienta web para crear y mantener propuestas/cotizaciones de servicios por hora en Chile. El primer corte será una aplicación demostrable como proyecto de portafolio.

## Stack y forma de trabajo

- API: Laravel.
- Frontend: Next.js.
- Entorno: Docker.
- Control de versiones: Git.
- Desarrollo guiado por TDD. Los cambios deben pasar pruebas de cálculos y API, chequeos de tipos y lint del frontend, análisis estático del backend y compilación de Docker en CI. Un fallo bloquea la integración.
- Diseño priorizado para escritorio, con capacidad de crear y consultar propuestas desde móvil.

## Alcance del primer corte

- Aplicación monousuario, sin registro, inicio de sesión ni administración en la interfaz. La colección de propuestas pertenece a la instancia desplegada; no hay aislamiento por cuenta.
- La autenticación y el uso multiusuario se planifican como un issue posterior: **multiusuario con auth**.
- Crear, editar y eliminar propuestas e ítems. La eliminación es definitiva y solicita confirmación.
- Barra lateral colapsable con lista de propuestas y botón **Nueva propuesta**. La lista se ordena por última modificación, de más reciente a más antigua.
- La búsqueda, los estados de propuesta y la exportación a PDF quedan para una etapa posterior.
- Título editable. Cabecera colapsable, inicialmente plegada, con Solicitante, Correo y Descripción.
- El título es obligatorio. Solicitante y Descripción son opcionales. Correo es opcional, pero debe tener formato válido cuando se informa.
- Una propuesta nueva tiene el título **Nueva propuesta** y una fila de ítem vacía. Las propuestas incompletas se pueden guardar.
- Un ítem válido requiere Trabajo, Horas estimadas y Valor hora. Trabajo debe tener texto; Horas estimadas son enteras y mayores que cero; Valor hora debe ser mayor que cero.
- Una fila vacía o incompleta se guarda como borrador y se excluye de los totales hasta que todos sus campos sean válidos.
- Las horas no tienen fracciones.
- El Valor hora de cada ítem se inicializa con una tarifa base de configuración. La tarifa es un valor de configuración de la aplicación, no de un perfil de usuario; su importe inicial concreto queda pendiente de definir.
- La tarifa base copiada al crear una propuesta se conserva y se informa como **Tarifa base al crear**. Los valores efectivos por ítem también quedan visibles. Cambiar la configuración de tarifa afecta propuestas nuevas, no las existentes.
- Autoguardado con estados visibles de guardando, guardado y error; guardar poco después de que el usuario deje de editar y también al salir del campo.

## Impuestos y cálculos

- Moneda: pesos chilenos (CLP), mostrados sin decimales.
- Las tasas se mantienen en una tabla sembrada con seeders y no se editan desde la aplicación en este corte.
- Tasas iniciales:

  | Año | IVA | Retención de honorarios |
  | --- | ---: | ---: |
  | 2026 | 19% | 15,25% |
  | 2027 | 19% | 16% |
  | 2028 | 19% | 17% |

- El año tributario por defecto es el actual y puede cambiarse en la propuesta. Solo se pueden seleccionar años con tasas configuradas.
- Cada propuesta guarda una copia de las tasas de IVA y retención usadas. Las tasas guardadas permiten conservar y mostrar los cálculos originales. Si se cambia explícitamente el año de una propuesta, se cargan las tasas de ese año y se recalculan sus totales.
- La tasa aplicable de IVA se muestra directamente; no se ofrece un selector redundante de tasas iguales.
- **Factura:** el usuario elige si los valores por hora son netos o incluyen IVA. En modo neto, se agrega IVA. En modo IVA incluido, el neto se obtiene dividiendo por 1 + la tasa guardada y el IVA es la diferencia con el importe ingresado.
- **Boleta de honorarios:** el usuario elige si los valores por hora son brutos o líquidos. En modo bruto, retención = bruto × tasa y líquido = bruto − retención. En modo líquido, bruto = líquido ÷ (1 − tasa) y la retención es la diferencia entre bruto y líquido.
- Al cambiar Factura/Boleta o la base bruto/líquido, se conservan los valores ingresados y se recalculan los desgloses.
- El costo por ítem es Horas estimadas × Valor hora. Se redondea cada costo al peso más cercano; impuestos y retenciones se calculan sobre la suma de los costos redondeados. El total visible debe reconciliar con las líneas.
- El redondeo es convencional al peso más cercano. En boletas, líquido se calcula como bruto menos retención redondeada.

## Glosario

| Término | Definición |
| --- | --- |
| Propuesta / cotización | Documento de estimación económica que reúne los datos del solicitante, los ítems de trabajo y sus totales. |
| Solicitante | Persona o entidad que recibe la propuesta. |
| Ítem | Línea de trabajo cotizada, con descripción, horas estimadas, valor por hora y costo. |
| Horas estimadas | Cantidad entera de horas previstas para un ítem. No admite fracciones en el primer corte. |
| Valor hora | Precio por hora aplicado a un ítem. Se inicializa desde la tarifa base de configuración y se puede modificar en la propuesta. |
| Tarifa base | Valor por hora definido en la configuración de la aplicación. Se copia en propuestas nuevas y sirve de valor inicial para sus ítems. |
| Costo del ítem | Horas estimadas multiplicadas por el valor hora del ítem, redondeado al peso más cercano. |
| Factura | Tipo de documento cuyo desglose presenta neto, IVA y total. |
| Boleta de honorarios | Tipo de documento cuyo desglose presenta bruto, retención y líquido. |
| Neto | Importe antes de agregar IVA. |
| Bruto | Importe de una boleta antes de descontar la retención. |
| Líquido | Importe que queda después de descontar la retención de una boleta. |
| IVA | Impuesto al valor agregado. En el primer corte las tasas iniciales son 19% para 2026–2028 y se guardan en la propuesta. |
| Retención | Porcentaje descontado del bruto de una boleta de honorarios; depende del año tributario. |
| Año tributario | Año cuyas tasas de IVA y retención se aplican a la propuesta. |
| Autoguardado | Persistencia automática de cambios de la propuesta y sus ítems, con indicación visible de su estado. |
| Seeder | Código de Laravel que carga datos iniciales en la base de datos; aquí se usa para las tasas anuales. |
| TDD | Desarrollo guiado por pruebas: escribir primero la prueba que define el comportamiento esperado y luego implementar hasta que pase. |

## Fuera del primer corte

- Registro, inicio de sesión, aislamiento de datos por usuario y administración desde la interfaz. Se abordarán con el issue **multiusuario con auth**.
- Edición de tasas desde la aplicación.
- Estados de propuestas, búsqueda y generación de PDF.
