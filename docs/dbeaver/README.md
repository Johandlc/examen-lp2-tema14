# DBeaver · Tema 14

## 1. Conectar a PostgreSQL

1. **Database → New Database Connection → PostgreSQL → Next.**
2. Datos de conexión:

   | Campo | Valor |
   |---|---|
   | Host | `localhost` |
   | Port | `5432` |
   | Database | `examen_lp2` (si aún no existe, pon `postgres`) |
   | Username | `postgres` |
   | Password | tu clave (la misma de `application.properties`) |

3. **Test Connection.** Si pide descargar el driver, acepta → **Finish**.

## 2. Crear la base y las tablas

1. Si la base no existe: clic derecho en la conexión → **Create → Database** → nombre `examen_lp2` → OK. Luego edita la conexión para que apunte a `examen_lp2`.
2. Clic derecho en `examen_lp2` → **SQL Editor → Open SQL script** (o `Ctrl+]`).
3. Pega el contenido de `database/00_base_usuarios.sql` (solo si no tienes usuarios) y ejecútalo como script: **Alt+X** (Mac: **⌥X**).
4. Haz lo mismo con `docs/tema14/bd.sql`. Al final verás `cancha y reserva_cancha` con 5 filas cada una.
5. En el panel izquierdo: clic derecho en **Tables → Refresh** para que aparezcan.

> **Ctrl+Enter** ejecuta solo la consulta donde está el cursor. **Alt+X** ejecuta todo el archivo.

## 3. Consultas para la defensa

Abre `consultas_tema14.sql` en el SQL Editor:

| Sección | Para qué |
|---|---|
| 1 | Listado con el nombre del cancha (lo mismo que devuelve la API) |
| 2 | Buscar por código (lo mismo que hace la operación SOAP) |
| 3 | Comprobar la regla de negocio: debe salir **0 filas** |
| 3b–3d | Disponibilidad, agenda del día e ingresos (lo mismo que los endpoints nuevos) |
| 4 | Cinco `INSERT` inválidos: **cada uno debe fallar** (horario ocupado, código duplicado, rango, formato, FK) |
| 5 | Ver todas las restricciones y el índice único parcial |
| 6 | Usuarios y su hash BCrypt |

## 4. Diagrama ER

Clic derecho en la tabla principal → **View Diagram** (o pestaña **ER Diagram** del esquema `public`) para mostrar la relación 1:N entre cancha → reserva_cancha.

## 5. Dejar la semilla limpia antes de la defensa

Vuelve a ejecutar `docs/tema14/bd.sql` con **Alt+X**: borra y recrea las dos tablas con sus 5 registros.
