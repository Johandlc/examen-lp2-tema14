package com.itq.examen.reservacancha.soap;

import jakarta.xml.ws.WebFault;

/** Se devuelve al cliente como SOAP Fault cuando el codigo no existe. */
@WebFault(name = "ReservaNoEncontrada", targetNamespace = ReservaCanchaSoapService.NS)
public class ReservaNoEncontradaFault extends Exception {

    public ReservaNoEncontradaFault(String message) {
        super(message);
    }
}
