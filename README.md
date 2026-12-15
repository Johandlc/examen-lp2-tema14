# Examen final LP2 · Tema 14

Módulo web en capas sobre un proyecto base con login (HttpSession), PostgreSQL y front React.

| Tema | Módulo | REST | SOAP | Front | Diseño |
|---|---|---|---|---|---|
| 14 | Alquiler de canchas sintéticas | `/api/v1/reservas-cancha` | `consultarReservaCanchaPorCodigo` en `/ws/reservas-cancha` | `/reservas-cancha` | DESIGN-2 (galería monocromo) |

**Stack:** Spring Boot 3.3 (Java 17+) · Spring Data JPA · Bean Validation · Spring Security (HttpSession + Basic, BCrypt) · Apache CXF (JAX-WS `@WebService`) · PostgreSQL · React 19 + Vite · Tailwind CSS v4 · Motion · three.js (React Three Fiber).

README del módulo con las pruebas de la defensa: [docs/tema14/README.md](docs/tema14/README.md).

---

## Estructura

```
backend/src/main/java/com/itq/examen/
├── auth/            ← proyecto base: login por sesión, usuario, BCrypt
├── common/          ← ApiError + GlobalExceptionHandler (400/401/403/404/409/500)
├── config/          ← SecurityConfig (401 / 403 por rol), handlers JSON
└── reservacancha/   ← TEMA 14  (entity · repository · dto · service · controller · soap)

frontend/src/
├── api/http.js              ← fetch con cookie de sesión + HttpError(ApiError)
├── auth/                    ← AuthContext, RutaProtegida
├── lib/useFormulario.js     ← formulario reactivo (errores por campo, Guardar deshabilitado)
└── modules/reservas-cancha  ← TEMA 14 (cancha 3D en líneas blancas detrás del wordmark)

database/00_base_usuarios.sql   ← usuarios del proyecto base (admin / operador)
docs/insomnia-tema14.json   ← colección REST + SOAP (incluye casos inválidos)
docs/soap/*.xml                 ← sobres SOAP listos para SoapUI
docs/dbeaver/                   ← guía de DBeaver + consultas de la defensa
IA.md                           ← declaración de uso de IA
```

## Cómo levantarlo

### 1. Base de datos

Con **DBeaver** sigue [docs/dbeaver/README.md](docs/dbeaver/README.md). Con la terminal:

```bash
psql -U postgres -c "CREATE DATABASE examen_lp2"
psql -U postgres -d examen_lp2 -f database/00_base_usuarios.sql   # solo si tu base no tiene usuarios
psql -U postgres -d examen_lp2 -f docs/tema14/bd.sql               ← script del módulo
```

En pgAdmin: abre cada archivo en el Query Tool de la base `examen_lp2` y ejecútalo (F5). Los scripts borran y vuelven a crear sus tablas, así que puedes correrlos las veces que quieras para dejar la semilla limpia.

### 2. Back (puerto 8081)

Ajusta usuario y clave de PostgreSQL en `backend/src/main/resources/application.properties` y ejecuta `ExamenApplication` desde IntelliJ, o:

```bash
cd backend
mvn spring-boot:run
```


### 3. Front (puerto 5174)

```bash
cd frontend
npm install
npm run dev
```

Abre `http://localhost:5174`. Vite reenvía `/api` y `/ws` al back, así que la cookie de sesión funciona sin configurar CORS.

### Usuarios de prueba

| Usuario | Clave | Rol | Puede eliminar |
|---|---|---|---|
| `admin` | `admin123` | ADMIN | Sí (204) |
| `operador` | `oper123` | OPERADOR | No (403) |

## Seguridad (R5)

- `SecurityConfig`: `/api/**` y `/ws/**` exigen autenticación → **401** con `ApiError` si no hay sesión.
- `DELETE /api/v1/**` → `hasRole("ADMIN")` → **403** para OPERADOR. Se valida en el back; el front muestra el botón a todos a propósito para poder provocar el 403 en la defensa.
- Login JSON en `POST /api/v1/auth/login` guarda el `SecurityContext` en la `HttpSession` (cookie `JSESSIONID`).
- También se acepta HTTP Basic para probar desde Insomnia y SoapUI.
- El WSDL (`?wsdl`) es público; las operaciones SOAP piden usuario (Basic).

## Si vas a integrarlo en tu propio proyecto base

2. Si tu proyecto ya tiene `ApiError` y `@RestControllerAdvice`, agrega solo los handlers que falten (`ReglaNegocioException` → 409, `DataIntegrityViolationException` → 409).
3. En tu `SecurityConfig` agrega `.requestMatchers(HttpMethod.DELETE, "/api/v1/**").hasRole("ADMIN")` antes de `.authenticated()`. Si usas JWT en vez de sesión, el resto no cambia.
4. Agrega la dependencia `cxf-spring-boot-starter-jaxws` y `cxf.path=/ws`.
5. En el front copia `modules/reservas-cancha` y registra sus rutas en `App.jsx`.

## Git (R7)

```bash
git add . && git commit -m "base-examen" && git push           # ANTES de empezar
git tag examen-final && git push && git push --tags
```
