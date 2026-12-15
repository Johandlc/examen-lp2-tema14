package com.itq.examen.reservacancha.dto;

import com.itq.examen.reservacancha.entity.Cancha;
import com.itq.examen.reservacancha.entity.ReservaCancha;

import java.math.BigDecimal;
import java.time.LocalDate;

/** DTO de salida: nunca se expone la entidad JPA. Incluye el nombre de la cancha (RF2). */
public record ReservaCanchaResponse(
        Long id,
        String codigo,
        String clienteNombre,
        String telefono,
        LocalDate fecha,
        Integer hora,
        String estado,
        Long canchaId,
        String canchaNombre,
        BigDecimal precioHora) {

    public static ReservaCanchaResponse from(ReservaCancha r) {
        Cancha c = r.getCancha();
        return new ReservaCanchaResponse(
                r.getId(), r.getCodigo(), r.getClienteNombre(), r.getTelefono(), r.getFecha(), r.getHora(),
                r.getEstado().name(), c.getId(), c.getNombre(), c.getPrecioHora());
    }
}
