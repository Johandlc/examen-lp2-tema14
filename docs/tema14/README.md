# Tema 14 · Alquiler de canchas sintéticas

Diseño del front: **DESIGN-2 (Nike · galería monocromo)**.

## Cómo probarlo

1. Ejecuta `docs/tema14/bd.sql` en la base `examen_lp2` (crea `cancha` (nombre UNIQUE, precio_hora NUMERIC(10,2) > 0) y `reserva_cancha` (codigo UNIQUE CAN-0001, cliente_nombre, telefono de 10 dígitos, fecha DATE, hora 6–22, estado RESERVADA/CANCELADA, cancha_id FK); 5 registros por tabla).
2. Levanta el back (`ExamenApplication`) y el front (`npm run dev`).
3. Entra en `http://localhost:5174/reservas-cancha` con un usuario de prueba.
4. Importa `docs/insomnia-tema14.json` en Insomnia (carpeta *Tema 14*). Todas las peticiones traen Basic Auth configurado.

| Usuario | Clave | Rol |
|---|---|---|
| `admin` | `admin123` | ADMIN · puede eliminar |
| `operador` | `oper123` | OPERADOR · DELETE → 403 |

## Endpoints

| Método | Ruta | Respuesta |
|---|---|---|
| GET | `/api/v1/reservas-cancha` | 200 · lista con el nombre de cancha (RF2) |
| GET | `/api/v1/reservas-cancha/{id}` | 200 · 404 |
| POST | `/api/v1/reservas-cancha` | 201 + `Location` · 400 · 404 (cancha no existe) · 409 |
| PUT | `/api/v1/reservas-cancha/{id}` | 200 · 400 · 404 · 409 |
| DELETE | `/api/v1/reservas-cancha/{id}` | 204 (ADMIN) · 403 (OPERADOR) · 404 |
| GET | `/api/v1/canchas` | 200 · datos del select (RF6) |
| GET | `/api/v1/reservas-cancha/disponibilidad?canchaId=1&fecha=2026-12-18` | 200 · horas 6–22 libres u ocupadas · 400 sin fecha · 404 cancha inexistente |
| GET | `/api/v1/reservas-cancha/agenda?fecha=2026-12-18` | 200 · todos los registros del día |
| PATCH | `/api/v1/reservas-cancha/{id}/cancelar` | 200 · pasa a CANCELADA · 404 · 409 si ya estaba CANCELADA |
| SOAP | `/ws/reservas-cancha` → `consultarReservaCanchaPorCodigo(codigo)` | datos reales · SOAP Fault si no existe |
| GET | `/ws/reservas-cancha?wsdl` | WSDL |

Sin sesión ni Basic Auth, cualquier ruta del módulo responde **401**.

Cuerpo JSON (POST/PUT): `codigo, clienteNombre, telefono, fecha, hora, estado, canchaId`.

## Funcionalidades extra (además de lo que pide el examen)

- **Disponibilidad por horas** en el formulario: al elegir cancha y fecha se piden las horas al back; las ocupadas salen tachadas y no se pueden elegir, así el usuario evita el 409 antes de enviar. Al editar, la hora del propio registro sigue disponible.
- **Agenda del día**: cuadrícula cancha × hora para los próximos 7 días. Clic en una celda ocupada → editar; clic en una libre → formulario con cancha, fecha y hora ya llenos.
- **Acción rápida `PATCH /{id}/cancelar`**: pasa el registro a CANCELADA sin abrir el formulario. Usa el mismo Service; si ya estaba CANCELADA responde 409.
- **Indicadores**: activos, canceladas y dinero proyectado.
- **Tabla**: filtro por estado, búsqueda, orden por cualquier columna, paginación de 8 en 8 y **exportar CSV** (abre bien en Excel).
- **Toasts** de confirmación al crear, editar, cancelar o eliminar.

## DBeaver

Guía de conexión y consultas listas en [`docs/dbeaver/`](../dbeaver/README.md): listado con JOIN, comprobación de la regla, disponibilidad, agenda, ingresos y cinco INSERT inválidos que demuestran las restricciones.

## Regla de negocio (RF4 · 409)

Una cancha no puede tener dos reservas **RESERVADAS** en la misma fecha y hora.

Se aplica en **tres barreras**:

1. **Front** (`validar*.js`): formato y rangos de cada campo; Guardar queda deshabilitado mientras haya errores.
2. **Service** (`ReservaCanchaServiceImpl`): `@Valid` en el DTO (400 con error por campo). Después, en el Service, el código duplicado y el choque de horario (`existsByCanchaIdAndFechaAndHoraAndEstado`) lanzan `ReglaNegocioException` → **409** con mensaje claro. Al editar se usa la variante `...AndIdNot` para no chocar consigo mismo.
3. **PostgreSQL** (`bd.sql`): `UNIQUE`, `CHECK` e índice único parcial `ux_reserva_cancha_horario_reservada`. Si algo se salta el Service (por ejemplo, dos peticiones al mismo tiempo), `GlobalExceptionHandler` traduce `DataIntegrityViolationException` a **409**, nunca a 500.

Una reserva CANCELADA libera el horario: solo se cuentan las RESERVADAS. Ejemplo en la semilla: CAN-0003 está CANCELADA en el mismo horario que CAN-0001.

## Guion de la defensa

| Qué se pide | Cómo hacerlo |
|---|---|
| Crear desde el front | **Nuevo/a** → llenar → Guardar. Vuelve al listado con aviso y la fila nueva. |
| Editar desde el front | **Editar** en una fila → cambiar → Guardar. |
| Eliminar desde el front | Entrar como `admin` → **Eliminar** → confirmar → 204. |
| **400** | Insomnia *05 Crear inválida*. En el front: marca *Modo prueba: enviar sin validar en el front* y guarda con datos malos; los mensajes del back aparecen debajo de cada campo. En modo normal escribe código `CAN-1`, teléfono `09912`, hora `23` y mira los errores en vivo. |
| **409** | Crear con **Cancha 1 - Fútbol 5**, fecha **2026-12-18**, hora **18**, estado **RESERVADA** (choca con CAN-0001). También: código repetido `CAN-0001`. |
| **401** | Insomnia *10 Listar SIN autenticación*. |
| **403** | Entrar como `operador` → **Eliminar** → el aviso muestra «403 · SIN PERMISO». O Insomnia *11*. |
| SOAP existente | Insomnia *15* o SoapUI con `docs/soap/tema14_consultar_existente.xml` → devuelve los datos de `CAN-0001`. |
| SOAP Fault | Insomnia *16* o `docs/soap/tema14_consultar_inexistente.xml` → `<soap:Fault>` con el mensaje «No existe…». |

### SoapUI

1. *File → New SOAP Project* → WSDL: `http://localhost:8081/ws/reservas-cancha?wsdl`.
2. En la petición generada: pestaña **Auth** → *Basic* → `admin` / `admin123` → marca *Authenticate pre-emptively*.
3. Pega el contenido del XML de `docs/soap/` y envía.

## Mapa de requisitos → código

| Req. | Dónde está |
|---|---|
| R1 | `docs/tema14/bd.sql` |
| R2 | `reservacancha/controller` → `service` (interfaz inyectada por constructor) → `repository`; DTO `dto/*Request` y `dto/*Response` |
| R3 | `service/ReservaCanchaServiceImpl` (regla 409) + anotaciones en `dto/ReservaCanchaRequest` + `GlobalExceptionHandler` |
| R4 | `frontend/src/modules/reservas-cancha/` + `lib/useFormulario.js` |
| R5 | `config/SecurityConfig.java` |
| R6 | `reservacancha/soap/` (el `*SoapServiceImpl` llama al mismo `ReservaCanchaService` que REST; `ReservaNoEncontradaFault` → SOAP Fault) |
| R7 | Commits, etiqueta `examen-final`, este README e `IA.md` |

## Decisiones técnicas que puedes justificar (I4)

- **La regla va en el Service y no en el Controller.** Así la reutilizan REST y SOAP, y el Controller solo traduce HTTP (SRP). Si estuviera en el front, cualquiera con Insomnia la saltaría.
- **409 y no 400.** El JSON es válido (400 es para datos mal formados). Lo que falla es el estado actual del recurso: el horario ya está ocupado. Por eso es un conflicto.
- **Índice único parcial en vez de un UNIQUE normal.** Un UNIQUE(fk, fecha, hora) impediría tener una reserva CANCELADA y otra activa en el mismo horario. El índice parcial (`WHERE estado = ...`) aplica la regla exacta y protege ante condiciones de carrera.
- **DTO de entrada y salida.** No se expone la entidad JPA: se controla qué entra (validación) y qué sale (nombre de cancha, sin relaciones lazy).
- **`saveAndFlush`.** Obliga a ejecutar el INSERT/UPDATE dentro del método, así una violación de la BD se convierte en 409 en el handler y no explota al hacer commit.
- **`join fetch` en el listado.** Trae cancha en la misma consulta (evita N+1).

## Front (DESIGN-2 · Nike)

Solo negro, blanco y grises en la interfaz: el único color es el verde de la cancha sintética 3D (three.js), que hace de «producto» en el hero y en el login, como la fotografía en la guía. Botones en píldora de 30 px, sin sombras ni degradados, tarjetas e inputs con esquinas rectas, nav de dos niveles, titulares en Jost 76 px (sustituto de Nike Futura) y Inter (sustituto de Helvetica Now). Formulario reactivo por pasos con `useFormulario`: los errores se recalculan en cada cambio, aparecen debajo de cada campo y **Guardar** queda deshabilitado mientras haya alguno. Los 400 del back se pintan por campo y los 409/403/404 en un aviso arriba.
