package com.itq.examen.reservacancha.controller;

import com.itq.examen.reservacancha.dto.HoraDisponibleResponse;
import com.itq.examen.reservacancha.dto.ReservaCanchaRequest;
import com.itq.examen.reservacancha.dto.ReservaCanchaResponse;
import com.itq.examen.reservacancha.service.ReservaCanchaService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.time.LocalDate;
import java.util.List;

/** Controller delgado: recibe HTTP, valida con @Valid y delega todo al Service. */
@RestController
@RequestMapping("/api/v1/reservas-cancha")
public class ReservaCanchaController {

    private final ReservaCanchaService service;

    public ReservaCanchaController(ReservaCanchaService service) {
        this.service = service;
    }

    @GetMapping
    public List<ReservaCanchaResponse> listar() {
        return service.listar();                                   // 200
    }

    /** GET /api/v1/reservas-cancha/disponibilidad?canchaId=1&fecha=2026-12-18 */
    @GetMapping("/disponibilidad")
    public List<HoraDisponibleResponse> disponibilidad(@RequestParam Long canchaId,
                                                       @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha) {
        return service.disponibilidad(canchaId, fecha);
    }

    /** GET /api/v1/reservas-cancha/agenda?fecha=2026-12-18 */
    @GetMapping("/agenda")
    public List<ReservaCanchaResponse> agenda(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha) {
        return service.agenda(fecha);
    }

    @GetMapping("/{id}")
    public ReservaCanchaResponse buscar(@PathVariable Long id) {
        return service.buscarPorId(id);                            // 200 o 404
    }

    @PostMapping
    public ResponseEntity<ReservaCanchaResponse> crear(@Valid @RequestBody ReservaCanchaRequest request) {
        ReservaCanchaResponse creada = service.crear(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}").buildAndExpand(creada.id()).toUri();
        return ResponseEntity.created(location).body(creada);      // 201 + Location
    }

    @PutMapping("/{id}")
    public ReservaCanchaResponse actualizar(@PathVariable Long id, @Valid @RequestBody ReservaCanchaRequest request) {
        return service.actualizar(id, request);                    // 200, 400, 404 o 409
    }

    /** PATCH /api/v1/reservas-cancha/{id}/cancelar  → 200, 404 o 409 si ya estaba CANCELADA */
    @PatchMapping("/{id}/cancelar")
    public ReservaCanchaResponse cancelar(@PathVariable Long id) {
        return service.cancelar(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {  // solo ADMIN (SecurityConfig)
        service.eliminar(id);
        return ResponseEntity.noContent().build();                 // 204
    }
}
