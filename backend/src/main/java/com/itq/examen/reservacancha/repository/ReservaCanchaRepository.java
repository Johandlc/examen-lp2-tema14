package com.itq.examen.reservacancha.repository;

import com.itq.examen.reservacancha.entity.EstadoReserva;
import com.itq.examen.reservacancha.entity.ReservaCancha;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ReservaCanchaRepository extends JpaRepository<ReservaCancha, Long> {

    /** join fetch: trae la cancha en la misma consulta (evita N+1). */
    @Query("select r from ReservaCancha r join fetch r.cancha order by r.fecha desc, r.hora desc")
    List<ReservaCancha> listarConCancha();

    Optional<ReservaCancha> findByCodigo(String codigo);

    boolean existsByCodigo(String codigo);

    boolean existsByCodigoAndIdNot(String codigo, Long id);

    /** Regla de negocio al crear. */
    boolean existsByCanchaIdAndFechaAndHoraAndEstado(Long canchaId, LocalDate fecha, Integer hora, EstadoReserva estado);

    /** Regla de negocio al editar: excluye la propia reserva. */
    boolean existsByCanchaIdAndFechaAndHoraAndEstadoAndIdNot(Long canchaId, LocalDate fecha, Integer hora,
                                                             EstadoReserva estado, Long id);

    /** Agenda: todos los registros de una fecha con su cancha (una sola consulta). */
    @Query("select r from ReservaCancha r join fetch r.cancha where r.fecha = :fecha order by r.hora")
    List<ReservaCancha> listarPorFecha(@Param("fecha") LocalDate fecha);

    /** Disponibilidad: registros activos de un cancha en una fecha. */
    List<ReservaCancha> findByCanchaIdAndFechaAndEstado(Long canchaId, LocalDate fecha, EstadoReserva estado);
}
