# Declaración de uso de inteligencia artificial

> ⚠️ Los apartados marcados con **[COMPLETA TÚ]** deben reflejar lo que hiciste tú. El docente comparará esto con lo que expliques en la defensa: una declaración que no coincide se califica como falta de transparencia (I1 = 0). Borra lo que no aplique y escribe con tus palabras.

## 1. Herramientas y versión

| Herramienta | Versión | Dónde |
|---|---|---|
| Claude (Anthropic) | Claude Opus 5.5 | claude.ai (app de escritorio) |
| **[COMPLETA TÚ]** otras (Copilot, ChatGPT…) o «ninguna» | | |

## 2. Para qué se usó cada una

- **Claude:** generar la primera versión del módulo del tema 14 (en la misma conversación se generó también el tema 13): scripts `bd.sql`, entidades, repositorios, DTO, Service con la regla 409, Controllers REST, servicio SOAP con CXF, configuración de seguridad por rol, front en React (listado y formulario reactivo) con el design system DESIGN-2 (Nike), colección de Insomnia y README.
- **[COMPLETA TÚ]**

## 3. Prompts principales (copiados tal como se escribieron)

```
Genera todo lo que se pide, los temas 13 y 14, utiliza un stack de react, three.js, tailwind, motion, utiliza el design2, para el tema 14 y para el tema 13 utiliza design3, cumple con todo lo que te pide
```

Adjuntos al prompt: `Examen_Final_LP2_ESTUDIANTES.docx`, `DESIGN-2.md` (Nike), `DESIGN-3.md` (Reflect).

```
dame .zip a parte de cada proyecto
```

```
cambia el diseño del tema 14 con este nuevo design
```

Adjunto: `DESIGN-4.md` (Freshman).

```
vuelve a utilizar el design2 para el tema 14 y mejora aun mas ambos proyectos visualmente, y tambien añade mas funcionalidades
```

```
tambien manda a dbeaver para las bases de datos y consultas
```

**[COMPLETA TÚ]** pega aquí los prompts que uses después (correcciones, dudas, cambios).

## 4. Partes asistidas por IA

- Backend: paquetes `auth`, `common`, `config`, `reservacancha`.
- Base de datos: `database/00_base_usuarios.sql`, `docs/tema14/bd.sql`.
- Front: `frontend/src/**`.
- Documentación: `README.md`, `docs/**`, colección de Insomnia, guía y consultas de DBeaver.
- Funcionalidades extra: endpoints de disponibilidad, agenda y PATCH; agenda, orden, paginación y CSV en el front.
- **[COMPLETA TÚ]** marca qué partes reescribiste o integraste a mano en tu proyecto base.

## 5. Qué modifiqué del código generado (con un ejemplo concreto)

**[COMPLETA TÚ]** Ejemplo de formato:

> En `application.properties` cambié la clave de PostgreSQL por la de mi equipo y el paquete `com.itq.examen` por el de mi proyecto. En `SecurityConfig` integré la regla `DELETE → hasRole("ADMIN")` dentro de mi configuración existente en vez de usar la generada.

## 6. Cómo verifiqué que la solución era correcta

Verificación hecha durante la generación:

- `bd.sql` ejecutado desde cero en PostgreSQL 16 (5 registros por tabla). Se comprobó que la BD rechaza: el mismo vehículo/cancha AGENDADA/RESERVADA en la misma fecha y hora (índice parcial), hora fuera de rango (CHECK) y teléfono de menos de 10 dígitos (CHECK). Un registro DICTADA en el mismo horario sí se acepta.
- Front compilado con `vite build` y revisado en navegador: errores en vivo por campo, Guardar deshabilitado, aviso de 409 visible, listado con el nombre de la tabla relacionada.

**[COMPLETA TÚ]** tus pruebas: Insomnia (01–16 de cada carpeta: 200, 201 + Location, 204, 400, 401, 403, 404, 409), SoapUI (código existente y SOAP Fault), psql/pgAdmin.

## 7. Un error o limitación de la IA que detecté y cómo lo corregí

Limitaciones reales durante la generación:

- El entorno de la IA no tenía acceso a Maven Central, así que **no pudo compilar ni ejecutar el backend Java**: solo revisó la sintaxis con `javac`. La compilación y las pruebas del back se hicieron en mi equipo. **[COMPLETA TÚ]** anota aquí cualquier error que te haya salido al compilar y cómo lo arreglaste.
- Al pedir el DESIGN-4 solo para el tema 13, el tema 14 también terminó con ese diseño. Lo detecté al abrir el front (fondo negro y «+ MENU» en vez del DESIGN-2) y pedí volver al DESIGN-2.
- En la primera versión del front, la cancha 3D del tema 14 quedaba encima del titular y la tabla del tema 13 cortaba la columna «Eliminar». Se detectó al revisar capturas y se corrigió alejando la cámara y reduciendo el padding.

**[COMPLETA TÚ]** un error que hayas encontrado tú.

## 8. Qué decidí y escribí sin IA

**[COMPLETA TÚ]** Ejemplos: la elección del proyecto base, los datos de la semilla, el cambio en vivo de la defensa, la integración con tu login existente… Si no hubo nada, decláralo.
