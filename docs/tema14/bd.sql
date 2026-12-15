-- =====================================================================
--  TEMA 14 · Alquiler de canchas sintéticas
--  Crea las 2 tablas desde cero + semilla de 5 registros por tabla.
--  psql -U postgres -d examen_lp2 -f docs/tema14/bd.sql
-- =====================================================================
DROP TABLE IF EXISTS reserva_cancha;
DROP TABLE IF EXISTS cancha;

-- Tabla relacionada --------------------------------------------------
CREATE TABLE cancha (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre      VARCHAR(60)   NOT NULL,
    precio_hora NUMERIC(10,2) NOT NULL,
    CONSTRAINT uq_cancha_nombre UNIQUE (nombre),
    CONSTRAINT ck_cancha_precio CHECK (precio_hora > 0)
);

-- Tabla principal ----------------------------------------------------
CREATE TABLE reserva_cancha (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    codigo         VARCHAR(8)   NOT NULL,
    cliente_nombre VARCHAR(100) NOT NULL,
    telefono       VARCHAR(10)  NOT NULL,
    fecha          DATE         NOT NULL,
    hora           INTEGER      NOT NULL,
    estado         VARCHAR(10)  NOT NULL DEFAULT 'RESERVADA',
    cancha_id      BIGINT       NOT NULL REFERENCES cancha (id),
    CONSTRAINT uq_reserva_codigo   UNIQUE (codigo),
    CONSTRAINT ck_reserva_codigo   CHECK (codigo ~ '^CAN-[0-9]{4}$'),
    CONSTRAINT ck_reserva_telefono CHECK (telefono ~ '^[0-9]{10}$'),
    CONSTRAINT ck_reserva_hora     CHECK (hora BETWEEN 6 AND 22),
    CONSTRAINT ck_reserva_estado   CHECK (estado IN ('RESERVADA', 'CANCELADA'))
);

-- Última barrera de la regla de negocio: una cancha no puede tener dos
-- reservas RESERVADAS en la misma fecha y hora (índice único parcial).
CREATE UNIQUE INDEX ux_reserva_cancha_horario_reservada
    ON reserva_cancha (cancha_id, fecha, hora)
    WHERE estado = 'RESERVADA';

-- Semilla ------------------------------------------------------------
INSERT INTO cancha (nombre, precio_hora) VALUES
('Cancha 1 - Fútbol 5',       25.00),
('Cancha 2 - Fútbol 5',       25.00),
('Cancha 3 - Fútbol 7',       40.00),
('Cancha 4 - Fútbol 7 Techada', 45.00),
('Cancha 5 - Ecuavóley',      15.00);

INSERT INTO reserva_cancha (codigo, cliente_nombre, telefono, fecha, hora, estado, cancha_id) VALUES
('CAN-0001', 'Pedro Quishpe',        '0991234567', '2026-12-18', 18, 'RESERVADA', 1),
('CAN-0002', 'Liga Barrial La Vicentina', '0987654321', '2026-12-18', 18, 'RESERVADA', 3),
('CAN-0003', 'Sofía Morales',        '0976543210', '2026-12-18', 18, 'CANCELADA', 1),
('CAN-0004', 'Club Los Pumas',       '0965432109', '2026-12-19', 20, 'RESERVADA', 4),
('CAN-0005', 'Andrés Villacís',      '0954321098', '2026-12-20',  9, 'RESERVADA', 5);

SELECT 'cancha' AS tabla, count(*) FROM cancha
UNION ALL
SELECT 'reserva_cancha', count(*) FROM reserva_cancha;
