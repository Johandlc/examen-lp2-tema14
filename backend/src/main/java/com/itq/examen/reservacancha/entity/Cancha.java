package com.itq.examen.reservacancha.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;

/** Tabla relacionada: cancha sintetica del complejo. */
@Entity
@Table(name = "cancha")
public class Cancha {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 60)
    private String nombre;

    @Column(name = "precio_hora", nullable = false, precision = 10, scale = 2)
    private BigDecimal precioHora;

    public Long getId() { return id; }
    public String getNombre() { return nombre; }
    public BigDecimal getPrecioHora() { return precioHora; }
}
