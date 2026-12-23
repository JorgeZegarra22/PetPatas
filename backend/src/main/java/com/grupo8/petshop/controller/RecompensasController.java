package com.grupo8.petshop.controller;

import com.grupo8.petshop.dto.entidades.ConfirmarPedidoRequest;
import com.grupo8.petshop.service.imp.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequiredArgsConstructor
public class RecompensasController {
    private final PetPuntos puntos;
    private final Cupones cupones;
    private final ConfirmacionPedidoService pedidos;

    @GetMapping("/api/petpuntos")
    public PetPuntos.Cuenta cuenta() { return puntos.cuenta(); }

    @PostMapping("/api/payments/cotizar")
    public Cupones.Oferta cotizar(@Valid @RequestBody ConfirmarPedidoRequest solicitud) {
        return pedidos.cotizar(solicitud);
    }

    @GetMapping("/api/cupones")
    public List<Cupones.Cupon> listar() { return cupones.listar(); }

    @PostMapping("/api/cupones")
    @ResponseStatus(HttpStatus.CREATED)
    public void crear(@Valid @RequestBody Cupones.Nuevo nuevo) { cupones.crear(nuevo); }

    @PutMapping("/api/cupones/{codigo}")
    public void activar(@PathVariable String codigo,@RequestParam boolean activo) {
        cupones.activar(codigo,activo);
    }
}
