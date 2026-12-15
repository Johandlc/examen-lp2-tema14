package com.itq.examen.reservacancha.service;

import com.itq.examen.common.RecursoNoEncontradoException;
import com.itq.examen.common.ReglaNegocioException;
import com.itq.examen.reservacancha.dto.HoraDisponibleResponse;
import com.itq.examen.reservacancha.dto.CanchaResponse;
import com.itq.examen.reservacancha.dto.ReservaCanchaRequest;
import com.itq.examen.reservacancha.dto.ReservaCanchaResponse;
import com.itq.examen.reservacancha.entity.Cancha;
import com.itq.examen.reservacancha.entity.EstadoReserva;
import com.itq.examen.reservacancha.entity.ReservaCancha;
import com.itq.examen.reservacancha.repository.CanchaRepository;
import com.itq.examen.reservacancha.repository.ReservaCanchaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

@Service
@Transactional
public class ReservaCanchaServiceImpl implements ReservaCanchaService {

    private final ReservaCanchaRepository reservaRepo;
    private final CanchaRepository canchaRepo;

    /** Inyeccion por constructor (sin @Autowired en campos). */
    public ReservaCanchaServiceImpl(ReservaCanchaRepository reservaRepo, CanchaRepository canchaRepo) {
        this.reservaRepo = reservaRepo;
        this.canchaRepo = canchaRepo;
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReservaCanchaResponse> listar() {
        return reservaRepo.listarConCancha().stream().map(ReservaCanchaResponse::from).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ReservaCanchaResponse buscarPorId(Long id) {
        return ReservaCanchaResponse.from(obtener(id));
    }

    @Override
    @Transactional(readOnly = true)
    public ReservaCanchaResponse buscarPorCodigo(String codigo) {
        return reservaRepo.findByCodigo(codigo)
                .map(ReservaCanchaResponse::from)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe una reserva con código " + codigo));
    }

    @Override
    public ReservaCanchaResponse crear(ReservaCanchaRequest req) {
        if (reservaRepo.existsByCodigo(req.codigo())) {
            throw new ReglaNegocioException("Ya existe una reserva con el código " + req.codigo());
        }
        EstadoReserva estado = EstadoReserva.valueOf(req.estado());
        Cancha cancha = obtenerCancha(req.canchaId());
        if (estado == EstadoReserva.RESERVADA
                && reservaRepo.existsByCanchaIdAndFechaAndHoraAndEstado(cancha.getId(), req.fecha(), req.hora(), EstadoReserva.RESERVADA)) {
            throw horarioOcupado(cancha, req);
        }
        ReservaCancha reserva = new ReservaCancha();
        copiar(req, estado, cancha, reserva);
        return ReservaCanchaResponse.from(reservaRepo.saveAndFlush(reserva));
    }

    @Override
    public ReservaCanchaResponse actualizar(Long id, ReservaCanchaRequest req) {
        ReservaCancha reserva = obtener(id);
        if (reservaRepo.existsByCodigoAndIdNot(req.codigo(), id)) {
            throw new ReglaNegocioException("Ya existe otra reserva con el código " + req.codigo());
        }
        EstadoReserva estado = EstadoReserva.valueOf(req.estado());
        Cancha cancha = obtenerCancha(req.canchaId());
        if (estado == EstadoReserva.RESERVADA
                && reservaRepo.existsByCanchaIdAndFechaAndHoraAndEstadoAndIdNot(
                        cancha.getId(), req.fecha(), req.hora(), EstadoReserva.RESERVADA, id)) {
            throw horarioOcupado(cancha, req);
        }
        copiar(req, estado, cancha, reserva);
        return ReservaCanchaResponse.from(reservaRepo.saveAndFlush(reserva));
    }

    @Override
    public void eliminar(Long id) {
        if (!reservaRepo.existsById(id)) {
            throw new RecursoNoEncontradoException("No existe la reserva con id " + id);
        }
        reservaRepo.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CanchaResponse> listarCanchas() {
        return canchaRepo.findAll().stream().map(CanchaResponse::from).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<HoraDisponibleResponse> disponibilidad(Long canchaId, LocalDate fecha) {
        obtenerCancha(canchaId); // 404 si el cancha no existe
        Map<Integer, ReservaCancha> ocupadas = reservaRepo
                .findByCanchaIdAndFechaAndEstado(canchaId, fecha, EstadoReserva.RESERVADA)
                .stream()
                .collect(Collectors.toMap(ReservaCancha::getHora, Function.identity(), (a, b) -> a));
        return IntStream.rangeClosed(6, 22)
                .mapToObj(h -> ocupadas.containsKey(h)
                        ? HoraDisponibleResponse.ocupada(h, ocupadas.get(h).getCodigo(), ocupadas.get(h).getClienteNombre())
                        : HoraDisponibleResponse.libre(h))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReservaCanchaResponse> agenda(LocalDate fecha) {
        return reservaRepo.listarPorFecha(fecha).stream().map(ReservaCanchaResponse::from).toList();
    }

    @Override
    public ReservaCanchaResponse cancelar(Long id) {
        ReservaCancha r = obtener(id);
        if (r.getEstado() == EstadoReserva.CANCELADA) {
            throw new ReglaNegocioException("La reserva " + r.getCodigo() + " ya está CANCELADA");
        }
        r.setEstado(EstadoReserva.CANCELADA);
        return ReservaCanchaResponse.from(reservaRepo.saveAndFlush(r));
    }

    // ---------------------------------------------------------------- auxiliares

    private ReservaCancha obtener(Long id) {
        return reservaRepo.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe la reserva con id " + id));
    }

    private Cancha obtenerCancha(Long id) {
        return canchaRepo.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe la cancha con id " + id));
    }

    /** REGLA DE NEGOCIO (409): una cancha no puede tener dos reservas RESERVADAS en la misma fecha y hora. */
    private ReglaNegocioException horarioOcupado(Cancha c, ReservaCanchaRequest req) {
        return new ReglaNegocioException("La cancha " + c.getNombre() + " ya tiene una reserva RESERVADA el "
                + req.fecha() + " a las " + req.hora() + ":00");
    }

    private void copiar(ReservaCanchaRequest req, EstadoReserva estado, Cancha cancha, ReservaCancha r) {
        r.setCodigo(req.codigo().trim());
        r.setClienteNombre(req.clienteNombre().trim());
        r.setTelefono(req.telefono());
        r.setFecha(req.fecha());
        r.setHora(req.hora());
        r.setEstado(estado);
        r.setCancha(cancha);
    }
}
