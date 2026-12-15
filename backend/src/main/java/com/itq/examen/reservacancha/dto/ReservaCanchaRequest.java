package com.itq.examen.reservacancha.dto;

import jakarta.validation.constraints.*;

import java.time.LocalDate;

/** DTO de entrada (POST y PUT). Primera barrera: Bean Validation con @Valid. */
public record ReservaCanchaRequest(

        @NotBlank(message = "El código es obligatorio")
        @Pattern(regexp = "^CAN-\\d{4}$", message = "El código debe tener el formato CAN-0001")
        String codigo,

        @NotBlank(message = "El nombre del cliente es obligatorio")
        @Size(min = 3, max = 100, message = "El nombre debe tener entre 3 y 100 caracteres")
        @Pattern(regexp = "^[\\p{L} ]+$", message = "El nombre solo puede tener letras y espacios")
        String clienteNombre,

        @NotBlank(message = "El teléfono es obligatorio")
        @Pattern(regexp = "^\\d{10}$", message = "El teléfono debe tener exactamente 10 dígitos")
        String telefono,

        @NotNull(message = "La fecha es obligatoria")
        LocalDate fecha,

        @NotNull(message = "La hora es obligatoria")
        @Min(value = 6, message = "La hora mínima es 6")
        @Max(value = 22, message = "La hora máxima es 22")
        Integer hora,

        @NotBlank(message = "El estado es obligatorio")
        @Pattern(regexp = "^(RESERVADA|CANCELADA)$", message = "El estado debe ser RESERVADA o CANCELADA")
        String estado,

        @NotNull(message = "Debes elegir una cancha")
        @Positive(message = "La cancha no es válida")
        Long canchaId) {
}
