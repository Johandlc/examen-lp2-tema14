package com.itq.examen.common;

/** Violacion de una regla de negocio del Service. Se traduce a 409 Conflict. */
public class ReglaNegocioException extends RuntimeException {
    public ReglaNegocioException(String mensaje) {
        super(mensaje);
    }
}
