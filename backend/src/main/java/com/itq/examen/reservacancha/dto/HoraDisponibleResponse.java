package com.itq.examen.reservacancha.dto;

/** Una hora del día con su estado para el cancha y la fecha consultados. */
public record HoraDisponibleResponse(int hora, boolean libre, String codigo, String nombre) {

    public static HoraDisponibleResponse libre(int hora) {
        return new HoraDisponibleResponse(hora, true, null, null);
    }

    public static HoraDisponibleResponse ocupada(int hora, String codigo, String nombre) {
        return new HoraDisponibleResponse(hora, false, codigo, nombre);
    }
}
