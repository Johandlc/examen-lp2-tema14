package com.itq.examen.auth;

import jakarta.persistence.*;

/** Usuario del sistema (tabla usuario del proyecto base). La clave se guarda con BCrypt. */
@Entity
@Table(name = "usuario")
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String username;

    @Column(name = "password_hash", nullable = false, length = 100)
    private String passwordHash;

    /** ADMIN u OPERADOR */
    @Column(nullable = false, length = 20)
    private String rol;

    public Long getId() { return id; }
    public String getUsername() { return username; }
    public String getPasswordHash() { return passwordHash; }
    public String getRol() { return rol; }
}
