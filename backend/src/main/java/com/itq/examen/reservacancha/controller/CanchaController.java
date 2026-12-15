package com.itq.examen.reservacancha.controller;

import com.itq.examen.reservacancha.dto.CanchaResponse;
import com.itq.examen.reservacancha.service.ReservaCanchaService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Catalogo para el select del formulario. */
@RestController
@RequestMapping("/api/v1/canchas")
public class CanchaController {

    private final ReservaCanchaService service;

    public CanchaController(ReservaCanchaService service) {
        this.service = service;
    }

    @GetMapping
    public List<CanchaResponse> listar() {
        return service.listarCanchas();
    }
}
