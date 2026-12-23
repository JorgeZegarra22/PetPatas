package com.grupo8.petshop.service.imp;

import com.grupo8.petshop.entity.Pedido;
import com.grupo8.petshop.entity.Usuario;
import com.grupo8.petshop.repository.IUsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
@Transactional
@RequiredArgsConstructor
public class PetPuntos {
    private final JdbcTemplate db;
    private final IUsuarioRepository usuarios;

    public Usuario titular() {
        String correo = SecurityContextHolder.getContext().getAuthentication().getName();
        return usuarios.buscarActivoParaConfirmar(correo)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN));
    }

    public record Cuenta(int saldo, List<Map<String,Object>> movimientos) {}

    public Cuenta cuenta() {
        Usuario usuario = titular();
        int saldo = actualizar(usuario);
        return new Cuenta(saldo, db.queryForList("""
            SELECT id, motivo, cantidad, creado, pedido_id AS pedidoId, vence, restante
            FROM movimiento_puntos WHERE usuario_id=? ORDER BY id DESC LIMIT 30
            """, usuario.getUsuarioId()));
    }

    private record Lote(long id, int saldo, LocalDate vence) {}

    // El llamador ya bloqueó al titular. Se consumen primero los puntos más antiguos.
    private List<Lote> lotes(Usuario usuario) {
        return db.query("""
            SELECT id, restante, vence FROM movimiento_puntos
            WHERE usuario_id=? AND restante>0 ORDER BY vence,id FOR UPDATE
            """, (rs,i) -> new Lote(rs.getLong(1),rs.getInt(2),rs.getDate(3).toLocalDate()), usuario.getUsuarioId());
    }

    public int actualizar(Usuario usuario) {
        int saldo = 0, vencidos = 0;
        for (Lote lote : lotes(usuario)) {
            if (!lote.vence().isAfter(LocalDate.now())) {
                db.update("UPDATE movimiento_puntos SET restante=0 WHERE id=?", lote.id());
                vencidos += lote.saldo();
            } else saldo += lote.saldo();
        }
        if (vencidos > 0) movimiento(usuario, null, "Vencimiento", -vencidos, null);
        usuario.setPuntos(saldo);
        return saldo;
    }

    private void movimiento(Usuario u, Long pedido, String motivo, int cantidad, LocalDate vence) {
        db.update("""
            INSERT INTO movimiento_puntos(usuario_id,pedido_id,motivo,cantidad,restante,vence)
            VALUES(?,?,?,?,?,?)
            """,u.getUsuarioId(),pedido,motivo,cantidad,Math.max(0,cantidad),vence);
    }

    public void ganar(Long id, Long pedido, String motivo, int cantidad) {
        if (cantidad <= 0) return;
        Usuario u = usuarios.bloquearParaGestion(id).orElseThrow();
        int saldo = actualizar(u);
        movimiento(u, pedido, motivo, cantidad, LocalDate.now().plusMonths(12));
        u.setPuntos(saldo + cantidad);
    }

    public void reservar(Pedido pedido) {
        int faltan = pedido.getPuntosUtilizados();
        if (faltan == 0) return;
        Usuario u = pedido.getUsuario();
        for (Lote lote : lotes(u)) {
            int usar = Math.min(faltan, lote.saldo());
            db.update("UPDATE movimiento_puntos SET restante=restante-? WHERE id=?", usar, lote.id());
            movimiento(u, pedido.getPedidoId(), "Canje", -usar, lote.vence());
            faltan -= usar;
            if (faltan == 0) break;
        }
        if (faltan != 0) throw new ResponseStatusException(HttpStatus.CONFLICT,"Saldo insuficiente");
        u.setPuntos(u.getPuntos() - pedido.getPuntosUtilizados());
    }

    // StripeWebhook mantiene el bloqueo del pedido y procesa el cierre solo una vez.
    public void liberar(Pedido pedido) {
        if (pedido.getPuntosUtilizados() > 0) {
            Usuario u = usuarios.bloquearParaGestion(pedido.getUsuario().getUsuarioId()).orElseThrow();
            int filas = db.update("""
                INSERT INTO movimiento_puntos(usuario_id,pedido_id,motivo,cantidad,restante,vence)
                SELECT usuario_id,pedido_id,'Devolución',-cantidad,-cantidad,vence
                FROM movimiento_puntos WHERE pedido_id=? AND motivo='Canje'
                """,pedido.getPedidoId());
            if (filas == 0 && pedido.getDescuentoPuntos() == null) {
                movimiento(u,pedido.getPedidoId(),"Devolución",pedido.getPuntosUtilizados(),LocalDate.now().plusMonths(12));
            }
            actualizar(u);
        }
        if (pedido.getCodigoCupon() != null)
            db.update("UPDATE cupon SET usos=usos-1 WHERE codigo=? AND usos>0", pedido.getCodigoCupon());
    }
}
