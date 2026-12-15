package com.itq.examen.reservacancha.service;

import com.itq.examen.reservacancha.dto.HoraDisponibleResponse;
import com.itq.examen.reservacancha.dto.CanchaResponse;
import com.itq.examen.reservacancha.dto.ReservaCanchaRequest;
import com.itq.examen.reservacancha.dto.ReservaCanchaResponse;

import java.time.LocalDate;
import java.util.List;

/** Contrato del Service. REST y SOAP dependen de esta interfaz, no de la implementacion. */
public interface ReservaCanchaService {

    List<ReservaCanchaResponse> listar();

    ReservaCanchaResponse buscarPorId(Long id);

    ReservaCanchaResponse buscarPorCodigo(String codigo);

    ReservaCanchaResponse crear(ReservaCanchaRequest request);

    ReservaCanchaResponse actualizar(Long id, ReservaCanchaRequest request);

    void eliminar(Long id);

    List<CanchaResponse> listarCanchas();

    /** Horas 6–22 de un cancha en una fecha: libres u ocupadas por un registro RESERVADA. */
    List<HoraDisponibleResponse> disponibilidad(Long canchaId, LocalDate fecha);

    /** Todos los registros de una fecha (vista de agenda). */
    List<ReservaCanchaResponse> agenda(LocalDate fecha);

    /** Acción rápida: pasa el registro a CANCELADA. */
    ReservaCanchaResponse cancelar(Long id);
}
