-- =====================================================================
--  Proyecto base: usuarios con rol (si tu proyecto ya tiene usuarios,
--  NO ejecutes este script: solo asegúrate de tener un ADMIN y un OPERADOR)
--  Ejecutar en la base examen_lp2:   psql -U postgres -d examen_lp2 -f database/00_base_usuarios.sql
-- =====================================================================
DROP TABLE IF EXISTS usuario;

CREATE TABLE usuario (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username      VARCHAR(50)  NOT NULL,
    password_hash VARCHAR(100) NOT NULL,              -- BCrypt, nunca la clave en texto plano
    rol           VARCHAR(20)  NOT NULL,
    CONSTRAINT uq_usuario_username UNIQUE (username),
    CONSTRAINT ck_usuario_rol CHECK (rol IN ('ADMIN', 'OPERADOR'))
);

-- admin / admin123      operador / oper123
INSERT INTO usuario (username, password_hash, rol) VALUES
('admin',    '$2a$10$hHnstsmk69FAov5/gMGlaeohxHkozqzy3/2aQ32O0zMztWnWM5pZm', 'ADMIN'),
('operador', '$2a$10$3bdNkdfC6VTx4pkoHPvJxOI4oTUSPGdBPtfQPmnodkb6yowg5DOcW', 'OPERADOR');
