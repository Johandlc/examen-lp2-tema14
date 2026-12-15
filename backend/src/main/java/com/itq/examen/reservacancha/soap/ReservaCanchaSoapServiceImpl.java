package com.itq.examen.reservacancha.soap;

import com.itq.examen.common.RecursoNoEncontradoException;
import com.itq.examen.reservacancha.dto.ReservaCanchaResponse;
import com.itq.examen.reservacancha.service.ReservaCanchaService;
import jakarta.jws.WebService;
import org.springframework.stereotype.Component;

/**
 * Endpoint SOAP. NO repite logica: llama al MISMO ReservaCanchaService que usa el Controller REST.
 */
@Component
@WebService(
        serviceName = "ReservaCanchaService",
        portName = "ReservaCanchaPort",
        targetNamespace = ReservaCanchaSoapService.NS,
        endpointInterface = "com.itq.examen.reservacancha.soap.ReservaCanchaSoapService")
public class ReservaCanchaSoapServiceImpl implements ReservaCanchaSoapService {

    private final ReservaCanchaService service;

    public ReservaCanchaSoapServiceImpl(ReservaCanchaService service) {
        this.service = service;
    }

    @Override
    public ReservaCanchaSoapDto consultarReservaCanchaPorCodigo(String codigo) throws ReservaNoEncontradaFault {
        if (codigo == null || codigo.isBlank()) {
            throw new ReservaNoEncontradaFault("Debe enviar un código");
        }
        try {
            return toSoap(service.buscarPorCodigo(codigo.trim()));
        } catch (RecursoNoEncontradoException ex) {
            throw new ReservaNoEncontradaFault(ex.getMessage());   // -> SOAP Fault
        }
    }

    private ReservaCanchaSoapDto toSoap(ReservaCanchaResponse r) {
        ReservaCanchaSoapDto dto = new ReservaCanchaSoapDto();
        dto.setId(r.id());
        dto.setCodigo(r.codigo());
        dto.setClienteNombre(r.clienteNombre());
        dto.setTelefono(r.telefono());
        dto.setFecha(r.fecha().toString());
        dto.setHora(r.hora());
        dto.setEstado(r.estado());
        dto.setCanchaNombre(r.canchaNombre());
        dto.setPrecioHora(r.precioHora());
        return dto;
    }
}
