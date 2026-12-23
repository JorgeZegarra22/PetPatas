package com.grupo8.petshop.service.imp;

import jakarta.validation.constraints.*;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class Cupones {
    private final JdbcTemplate db;
    public record Nuevo(@NotBlank @Pattern(regexp="[a-zA-Z0-9_-]{3,32}") String codigo,
                        @Min(1) @Max(30) int porcentaje,
                        @NotNull @PositiveOrZero @Digits(integer=10,fraction=2) BigDecimal minimo,
                        @NotNull @FutureOrPresent LocalDate vence, @Positive int limite) {}
    public record Cupon(String codigo, int porcentaje, BigDecimal minimo, LocalDate vence,
                        int limite, int usos, boolean activo) {}
    public record Oferta(String codigo, long cuponCentimos, long puntosCentimos, long totalCentimos,
                         int maxPuntos, int ganancia) {}

    public void crear(Nuevo nuevo) {
        try {
            db.update("INSERT INTO cupon(codigo,porcentaje,minimo,vence,limite) VALUES(?,?,?,?,?)",
                    nuevo.codigo().toUpperCase(Locale.ROOT),nuevo.porcentaje(),nuevo.minimo(),nuevo.vence(),nuevo.limite());
        } catch (DuplicateKeyException ex) {
            throw conflicto("El código ya existe.");
        }
    }

    public void activar(String codigo, boolean activo) {
        db.update("UPDATE cupon SET activo=? WHERE codigo=?", activo, codigo);
    }

    public List<Cupon> listar() {
        return buscar("ORDER BY vence DESC,codigo");
    }

    private List<Cupon> buscar(String condicion, Object... args) {
        return db.query("SELECT codigo,porcentaje,minimo,vence,limite,usos,activo FROM cupon " + condicion,
                (rs,i) -> new Cupon(rs.getString(1),rs.getInt(2),rs.getBigDecimal(3),
                        rs.getDate(4).toLocalDate(),rs.getInt(5),rs.getInt(6),rs.getBoolean(7)), args);
    }

    @Transactional
    public Oferta calcular(String codigo, long subtotal, int puntos, int saldo, boolean reservar) {
        Cupon cupon = null;
        if (codigo != null && !codigo.isBlank()) {
            cupon = buscar(reservar ? "WHERE codigo=? FOR UPDATE" : "WHERE codigo=?",
                    codigo.strip().toUpperCase(Locale.ROOT)).stream().findFirst()
                    .orElseThrow(() -> conflicto("El cupón no existe."));
        }
        Oferta oferta = cotizar(cupon,subtotal,puntos,saldo);
        if (reservar && cupon != null)
            db.update("UPDATE cupon SET usos=usos+1 WHERE codigo=?",cupon.codigo());
        return oferta;
    }

    static Oferta cotizar(Cupon cupon, long subtotal, int puntos, int saldo) {
        if (subtotal <= 0 || subtotal > 99999999) throw conflicto("Importe fuera de rango.");
        long tope = subtotal * 30 / 100;
        long descuento = 0;
        if (cupon != null) {
            if (!cupon.activo() || cupon.vence().isBefore(LocalDate.now())) throw conflicto("Cupón inactivo o vencido.");
            if (cupon.usos() >= cupon.limite()) throw conflicto("El cupón agotó sus usos.");
            if (BigDecimal.valueOf(subtotal,2).compareTo(cupon.minimo()) < 0)
                throw conflicto("Compra mínima de S/ " + cupon.minimo() + " para este cupón.");
            descuento = Math.min(tope, (subtotal * cupon.porcentaje() + 50) / 100);
        }
        int max = (int)Math.min(saldo,(tope-descuento)/10);
        if (puntos < 0 || puntos > max) throw conflicto("Puedes usar hasta " + max + " PetPuntos.");
        long total = subtotal - descuento - puntos * 10L;
        return new Oferta(cupon == null ? null : cupon.codigo(), descuento, puntos*10L, total, max, (int)(total/1000));
    }

    private static ResponseStatusException conflicto(String mensaje) {
        return new ResponseStatusException(HttpStatus.CONFLICT, mensaje);
    }
}
