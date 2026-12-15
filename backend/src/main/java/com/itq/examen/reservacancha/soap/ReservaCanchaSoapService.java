package com.itq.examen.reservacancha.soap;

import jakarta.jws.WebMethod;
import jakarta.jws.WebParam;
import jakarta.jws.WebResult;
import jakarta.jws.WebService;

/** Contrato SOAP (JAX-WS). El WSDL se genera a partir de esta interfaz. */
@WebService(name = "ReservaCanchaSoap", targetNamespace = ReservaCanchaSoapService.NS)
public interface ReservaCanchaSoapService {

    String NS = "http://soap.examen.itq.com/reservas-cancha";

    @WebMethod(operationName = "consultarReservaCanchaPorCodigo")
    @WebResult(name = "reserva")
    ReservaCanchaSoapDto consultarReservaCanchaPorCodigo(@WebParam(name = "codigo") String codigo)
            throws ReservaNoEncontradaFault;
}
