package com.itq.examen.reservacancha.dto;

import com.itq.examen.reservacancha.entity.Cancha;

import java.math.BigDecimal;

/** Para llenar el select del formulario (RF6). */
public record CanchaResponse(Long id, String nombre, BigDecimal precioHora) {

    public static CanchaResponse from(Cancha c) {
        return new CanchaResponse(c.getId(), c.getNombre(), c.getPrecioHora());
    }
}
