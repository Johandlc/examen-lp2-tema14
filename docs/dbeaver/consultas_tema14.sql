-- =====================================================================
--  TEMA 14 · Consultas para DBeaver (base examen_lp2)
--  Ejecuta una consulta con Ctrl+Enter (Cmd+Enter en Mac) con el cursor dentro.
--  Las de la sección 4 DEBEN fallar: demuestran las restricciones (última barrera).
-- =====================================================================

-- 1. Listado como lo muestra la API (RF2: nombre de la cancha relacionada)
SELECT r.id, r.codigo, r.cliente_nombre, r.telefono, c.nombre AS cancha,
       r.fecha, lpad(r.hora::text, 2, '0') || ':00' AS hora, r.estado, c.precio_hora
FROM reserva_cancha r
JOIN cancha c ON c.id = r.cancha_id
ORDER BY r.fecha, r.hora;

-- 2. Buscar por código (lo mismo que hace la operación SOAP consultarReservaCanchaPorCodigo)
SELECT r.*, c.nombre AS cancha
FROM reserva_cancha r JOIN cancha c ON c.id = r.cancha_id
WHERE r.codigo = 'CAN-0001';

-- 3. Regla de negocio: ¿hay alguna cancha con dos reservas RESERVADAS en la misma fecha y hora?
--    Debe devolver 0 filas.
SELECT cancha_id, fecha, hora, count(*) AS reservas
FROM reserva_cancha
WHERE estado = 'RESERVADA'
GROUP BY cancha_id, fecha, hora
HAVING count(*) > 1;

-- 3b. Disponibilidad de una cancha en una fecha (igual que GET /disponibilidad)
SELECT h AS hora,
       CASE WHEN r.id IS NULL THEN 'LIBRE' ELSE 'OCUPADA · ' || r.codigo || ' · ' || r.cliente_nombre END AS estado
FROM generate_series(6, 22) AS h
LEFT JOIN reserva_cancha r ON r.cancha_id = 1 AND r.fecha = DATE '2026-12-18' AND r.hora = h AND r.estado = 'RESERVADA'
ORDER BY h;

-- 3c. Agenda de un día (igual que GET /agenda)
SELECT c.nombre AS cancha, r.hora, r.codigo, r.cliente_nombre, r.estado
FROM reserva_cancha r JOIN cancha c ON c.id = r.cancha_id
WHERE r.fecha = DATE '2026-12-18'
ORDER BY r.hora, c.nombre;

-- 3d. Ingresos proyectados y ocupación por cancha (solo RESERVADAS)
SELECT c.nombre, count(r.id) AS reservas, coalesce(sum(c.precio_hora), 0) AS ingresos
FROM cancha c
LEFT JOIN reserva_cancha r ON r.cancha_id = c.id AND r.estado = 'RESERVADA'
GROUP BY c.id, c.nombre
ORDER BY ingresos DESC;

-- 4. Restricciones: CADA una debe dar ERROR (el back las traduce a 409, nunca 500)
-- 4a. Horario ocupado -> ux_reserva_cancha_horario_reservada
INSERT INTO reserva_cancha (codigo, cliente_nombre, telefono, fecha, hora, estado, cancha_id)
VALUES ('CAN-0090', 'Prueba Choque', '0990000000', '2026-12-18', 18, 'RESERVADA', 1);
-- 4b. Código duplicado -> uq_reserva_codigo
INSERT INTO reserva_cancha (codigo, cliente_nombre, telefono, fecha, hora, estado, cancha_id)
VALUES ('CAN-0001', 'Prueba Duplicado', '0990000000', '2026-12-25', 10, 'RESERVADA', 2);
-- 4c. Hora fuera de rango -> ck_reserva_hora
INSERT INTO reserva_cancha (codigo, cliente_nombre, telefono, fecha, hora, estado, cancha_id)
VALUES ('CAN-0091', 'Prueba Hora', '0990000000', '2026-12-25', 23, 'RESERVADA', 2);
-- 4d. Teléfono inválido -> ck_reserva_telefono
INSERT INTO reserva_cancha (codigo, cliente_nombre, telefono, fecha, hora, estado, cancha_id)
VALUES ('CAN-0092', 'Prueba Tel', '09912', '2026-12-25', 10, 'RESERVADA', 2);
-- 4e. Cancha inexistente -> FK
INSERT INTO reserva_cancha (codigo, cliente_nombre, telefono, fecha, hora, estado, cancha_id)
VALUES ('CAN-0093', 'Prueba FK', '0990000000', '2026-12-25', 10, 'RESERVADA', 999);

-- 5. Ver todas las restricciones de las dos tablas (útil para explicar el diseño)
SELECT tc.table_name, tc.constraint_name, tc.constraint_type, cc.check_clause
FROM information_schema.table_constraints tc
LEFT JOIN information_schema.check_constraints cc ON cc.constraint_name = tc.constraint_name
WHERE tc.table_name IN ('cancha', 'reserva_cancha') AND tc.constraint_name NOT LIKE '%not_null%'
ORDER BY tc.table_name, tc.constraint_type;

SELECT indexname, indexdef FROM pg_indexes WHERE tablename = 'reserva_cancha';

-- 6. Usuarios del proyecto base (la clave está en BCrypt, nunca en texto plano)
SELECT id, username, rol, left(password_hash, 7) || '…' AS hash FROM usuario;
