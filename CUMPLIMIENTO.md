# Cumplimiento del examen · Tema 14

Mapa de cada requisito del documento «Examen Final LP2» → dónde se cumple en este proyecto.
✅ = hecho en el código · 🟡 = lo haces tú (Git, IA.md, defensa).

## Sección 2 · Instrucciones generales

| # | Qué pide | Estado | Dónde / qué hacer |
|---|---|---|---|
| 1 | Proyecto base con login, PostgreSQL y front | ✅ | `backend/.../auth/` (login HttpSession + BCrypt), `database/00_base_usuarios.sql`, `frontend/src/auth/` |
| 2 | Commit «base-examen» | 🟡 | `git commit -m "base-examen"` **antes** de copiar el módulo |
| 3 | Tema asignado | ✅ | Tema 14 (sección 11 del documento) |
| 4 | Paquete nuevo en el back y ruta nueva en el front | ✅ | Paquete `com.itq.examen.reservacancha` · ruta `/reservas-cancha` en `frontend/src/App.jsx` |
| 5 | Al menos 3 commits claros | 🟡 | Ejemplo en `README.md` (sección Git) |
| 6 | Etiqueta «examen-final» | 🟡 | `git tag examen-final && git push --tags` |

## Sección 3 · Requisitos comunes R1–R7

### R1 · Base de datos ✅ — `docs/tema14/bd.sql`

| Exigencia | Dónde |
|---|---|
| Crea las 2 tablas desde cero | `DROP TABLE IF EXISTS` + `CREATE TABLE cancha` y `reserva_cancha` |
| PK `BIGINT GENERATED ALWAYS AS IDENTITY` | `id` de ambas tablas |
| FK con `REFERENCES` | `cancha_id BIGINT NOT NULL REFERENCES cancha (id)` |
| `NOT NULL` | Todas las columnas |
| `UNIQUE` en el código | `uq_reserva_codigo` (además: nombre UNIQUE, precio_hora > 0) |
| `CHECK` en el rango | `ck_reserva_hora, ck_reserva_telefono` (hora 6–22 y teléfono de 10 dígitos) |
| `CHECK` en el estado | `ck_reserva_estado` (RESERVADA/CANCELADA) |
| Tipos correctos | `NUMERIC(10,2)` para dinero, `DATE` para fecha, `INTEGER` para hora |
| Semilla de 5 registros por tabla | Bloque `INSERT` al final (el script imprime los conteos) |
| Extra | Índice único parcial `ux_reserva_cancha_horario_reservada` = la regla de negocio como última barrera; CHECK de formato `ck_reserva_codigo` |

### R2 · API REST en capas ✅ — `/api/v1/reservas-cancha`

| Exigencia | Dónde |
|---|---|
| CRUD completo | `backend/src/main/java/com/itq/examen/reservacancha/controller/ReservaCanchaController.java`: GET lista, GET `/{id}`, POST, PUT `/{id}`, DELETE `/{id}` |
| Controller delgado | Solo recibe HTTP, `@Valid` y delega; sin try/catch ni acceso al Repository |
| Service con interfaz inyectada por constructor | `backend/src/main/java/com/itq/examen/reservacancha/service/ReservaCanchaService.java` (interfaz) + `ReservaCanchaServiceImpl.java` (constructor) |
| Repository | `backend/src/main/java/com/itq/examen/reservacancha/repository/ReservaCanchaRepository.java`, `CanchaRepository.java` |
| DTO de entrada y salida | `backend/src/main/java/com/itq/examen/reservacancha/dto/ReservaCanchaRequest.java`, `ReservaCanchaResponse.java` (nunca se expone la entidad) |
| 201 + Location | `crear()` → `ResponseEntity.created(location)` |
| 200 | GET y PUT |
| 204 | `eliminar()` → `noContent()` |
| 400 | `common/GlobalExceptionHandler.java` → `MethodArgumentNotValidException` (error por campo) |
| 404 | `RecursoNoEncontradoException` → 404 |
| 409 | `ReglaNegocioException` y `DataIntegrityViolationException` → 409 |
| Errores con ApiError | `common/ApiError.java` (timestamp, status, error, message, path, fieldErrors) |

### R3 · Regla de negocio y validación ✅

| Exigencia | Dónde |
|---|---|
| Regla en el Service, 409 con mensaje claro | `ReservaCanchaServiceImpl.crear()` y `actualizar()` → `existsByCanchaIdAndFechaAndHoraAndEstado` → `horarioOcupado()` → «Una cancha no puede tener dos reservas RESERVADAS en la misma fecha y hora» |
| Bean Validation en el DTO | `ReservaCanchaRequest.java`: `@NotBlank`, `@Size`, `@Pattern`, `@Min`, `@Max`, `@NotNull`, `@Positive` |
| `@Valid` | Parámetros de `crear()` y `actualizar()` del Controller |
| UNIQUE/CHECK de la BD como última barrera | `bd.sql` + `GlobalExceptionHandler` traduce `DataIntegrityViolationException` a **409, no 500** |

### R4 · Front reactivo ✅ — `frontend/src/modules/reservas-cancha/` (DESIGN-2)

| Exigencia | Dónde |
|---|---|
| Listado de la entidad principal | `ReservasListPage.jsx` (con el nombre del cancha) |
| Formulario reactivo crear/editar | `ReservaFormPage.jsx` + `frontend/src/lib/useFormulario.js` (rutas `/nueva` y `/:id/editar`) |
| Select que carga la tabla relacionada | `<select name="canchaId">` alimentado por `GET /api/v1/canchas` |
| Mensaje por campo | Componente `Campo` + `validarReserva.js` (se recalcula en cada cambio) |
| Guardar deshabilitado con errores | `disabled={!puedeGuardar}` (depende de `esValido`) |
| Muestra los errores 400/409 del back | 400 → debajo de cada campo (`setErroresServidor`); 409/403/404 → aviso arriba (`Aviso`) |

### R5 · Seguridad por rol ✅ — `backend/.../config/SecurityConfig.java`

| Exigencia | Dónde |
|---|---|
| Reutiliza la autenticación del base (HttpSession) | `auth/AuthController.java` guarda el `SecurityContext` en la sesión |
| Todas las rutas del módulo exigen autenticación → 401 | `.requestMatchers("/api/**", "/ws/**").authenticated()` + `JsonAuthEntryPoint` |
| DELETE solo ADMIN → 403 al otro rol | `.requestMatchers(HttpMethod.DELETE, "/api/v1/**").hasRole("ADMIN")` + `JsonAccessDeniedHandler` |
| Validado en el back (no solo ocultar botón) | El botón Eliminar se muestra a todos a propósito para provocar el 403 |

### R6 · Servicio SOAP ✅ — `backend/src/main/java/com/itq/examen/reservacancha/soap/`

| Exigencia | Dónde |
|---|---|
| Operación `consultarReservaCanchaPorCodigo(codigo)` | `ReservaCanchaSoapService.java` (`@WebService`, `@WebMethod`) |
| JAX-WS `@WebService` | Apache CXF (`cxf-spring-boot-starter-jaxws` en `pom.xml`) |
| Llama al MISMO Service que REST | `ReservaCanchaSoapServiceImpl` recibe `ReservaCanchaService` por constructor y usa `buscarPorCodigo()` |
| Datos reales | Mapea el `Response` del Service a `ReservaCanchaSoapDto` |
| SOAP Fault si no existe | `ReservaNoEncontradaFault` (`@WebFault`) |
| WSDL visible en `?wsdl` | `http://localhost:8081/ws/reservas-cancha?wsdl` (público) |

### R7 · Evidencias

| Exigencia | Estado | Dónde |
|---|---|---|
| ≥ 3 commits + etiqueta `examen-final` | 🟡 | Tú, con Git |
| README del módulo | ✅ | `docs/tema14/README.md` (cómo probar, usuarios por rol, guion de defensa) |
| IA.md en la raíz | ✅🟡 | `IA.md` — completa los apartados **[COMPLETA TÚ]** |

## Sección 5 · IA.md (8 apartados)

| # | Apartado | Estado |
|---|---|---|
| 1 | Herramientas y versión | ✅ Claude Opus 5.5 · 🟡 agrega otras si usaste |
| 2 | Para qué se usó | ✅ |
| 3 | Prompts tal como se escribieron | ✅ todos los de esta conversación |
| 4 | Partes asistidas | ✅ |
| 5 | Qué modificaste (ejemplo concreto) | 🟡 |
| 6 | Cómo verificaste | ✅ parte hecha · 🟡 agrega tus pruebas de Insomnia/SoapUI/DBeaver |
| 7 | Error o limitación de la IA | ✅ hay ejemplos reales · 🟡 agrega uno tuyo |
| 8 | Qué hiciste sin IA | 🟡 |

## Sección 6 · Productos

| Producto | Estado | Dónde |
|---|---|---|
| Repo con commits y etiqueta | 🟡 | Git |
| `bd.sql` del módulo | ✅ | `docs/tema14/bd.sql` |
| Colección Insomnia (REST) con casos inválidos | ✅ | `docs/insomnia-tema14.json` (21 peticiones: 200, 201, 204, 400, 401, 403, 404, 409, SOAP) |
| SoapUI (SOAP) | ✅🟡 | `docs/soap/*.xml` (existente y Fault). En SoapUI: New SOAP Project con el WSDL, pega los XML y **guarda el proyecto** (File → Save Project) para entregarlo |
| README del módulo | ✅ | `docs/tema14/README.md` |
| IA.md | ✅🟡 | `IA.md` |
| Sistema levantado (back, front, PostgreSQL) | 🟡 | Back `:8081`, front `:5174`, base `examen_lp2` |

## Sección 8 · Criterios P1–P6 (nivel Excelente)

| Criterio | Qué pide para Excelente | Cumple |
|---|---|---|
| P1 Base de datos (0,75) | Script sin errores, 2 tablas, PK, FK, NOT NULL, UNIQUE, CHECK rango y estado, tipos, semilla 5 | ✅ probado en PostgreSQL 16 desde cero |
| P2 API REST (1,25) | CRUD completo, capas, DTO, 201+Location, 204, 400, 404 | ✅ |
| P3 Regla y validación (1,00) | Regla en Service con 409, @Valid con error por campo, BD → 409 no 500 | ✅ |
| P4 Front reactivo (0,75) | Listado + form con select, mensaje por campo, Guardar deshabilitado, errores 400/409 | ✅ |
| P5 Seguridad (0,50) | 401 sin sesión, DELETE 403 al otro rol, validado en el back | ✅ |
| P6 SOAP (0,75) | Publicada con ?wsdl, mismo Service, datos reales, SOAP Fault | ✅ |

## Criterios B · I1–I4

| Criterio | Cómo lo cubres |
|---|---|
| I1 Transparencia | `IA.md` completo y coherente con lo que expliques |
| I2 Verificación | Insomnia (casos inválidos), SoapUI (Fault), `docs/dbeaver/consultas_tema14.sql` (5 INSERT que deben fallar) |
| I3 Cambio en vivo sin IA | Practica: agregar un `@Size`, cambiar un rango en el DTO y en el CHECK, cambiar un código HTTP |
| I4 Justificación técnica | `docs/tema14/README.md` → «Decisiones técnicas» (capa de la regla, 409 vs 400, índice parcial, DTO, `saveAndFlush`, `join fetch`) |

## Sección 11 · Requisitos funcionales del tema

| RF | Qué pide | Dónde |
|---|---|---|
| RF1 | Registrar validando todos los campos | `POST` + `@Valid` + `validarReserva.js` |
| RF2 | Listar con el nombre del cancha | `listarConVehiculo`/`listarConCancha` (`join fetch`) + `ReservasListPage.jsx` |
| RF3 | Consultar por id, editar, eliminar (eliminar solo admin) | `GET/PUT/DELETE /{id}` + `SecurityConfig` |
| RF4 | Regla de negocio 409 | `ReservaCanchaServiceImpl.horarioOcupado()` |
| RF5 | SOAP `consultarReservaCanchaPorCodigo(codigo)` | `backend/src/main/java/com/itq/examen/reservacancha/soap/` |
| RF6 | El formulario carga los canchas en un select | `ReservaFormPage.jsx` + `GET /api/v1/canchas` |

### Resultado esperado en la defensa

| Se pide | Cómo |
|---|---|
| Crear, editar y eliminar desde el front | Botones de la pantalla `/reservas-cancha` (eliminar como `admin`) |
| Provocar 400 | Insomnia «05» o marcar *Modo prueba* en el formulario y enviar código `CAN-1`, teléfono `09912`, hora `23` |
| Provocar 409 | Crear con Cancha 1 - Fútbol 5, 2026-12-18, hora 18, RESERVADA (o código repetido `CAN-0001`) |
| Provocar 401 | Insomnia «10 Listar SIN autenticación» |
| Provocar 403 | Entrar como `operador` y Eliminar (o Insomnia «11») |
| SOAP con código existente | `consultarReservaCanchaPorCodigo` con `CAN-0001` → datos reales |
| SOAP con código inexistente | `consultarReservaCanchaPorCodigo` con un código que no existe → SOAP Fault |

## Sección 7 · Grupo C (defensa teórica): ejemplos en tu código

| Grupo | Tema del documento | Ejemplo para citar |
|---|---|---|
| T1 | MVC y capas, SOLID | Controller → Service (interfaz) → Repository; SRP en el Controller delgado; DIP al depender de la interfaz |
| T1 | Códigos HTTP, HttpSession | 201/204/400/401/403/404/409; `AuthController` guarda el contexto en la sesión (cookie `JSESSIONID`) |
| T2 | IoC e inyección de dependencias | Inyección por constructor en Service, Controller y SOAP |
| T2 | DTO, búsqueda y paginación | `*Request`/`*Response`; búsqueda, orden y paginación en `lib/useTabla.js` |
| T3 | SOAP, WSDL, SOAP Fault | `@WebService`, `?wsdl`, `@WebFault` |
| T3 | REST y Spring MVC | `@RestController`, `ResponseEntity.created()` |
| T3 | Transacciones, pool, DAO/Repository | `@Transactional` en el ServiceImpl, HikariCP (`maximum-pool-size`), Spring Data JPA |
| T3 | Autenticación/autorización, BCrypt, seguridad declarativa | `SecurityConfig` (`hasRole`), `BCryptPasswordEncoder`, hashes en `usuario` |
| T3 | JDBC/PreparedStatement | Hibernate genera `PreparedStatement` con parámetros (ver SQL en consola con `format_sql`) |

## Además del examen (extra)

Disponibilidad por horas, agenda del día, acción rápida PATCH, indicadores, orden, paginación, exportar CSV, toasts y guía de DBeaver con consultas.
