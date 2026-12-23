-- Ejecutar una vez después de crear las tablas de la tienda.
CREATE TABLE IF NOT EXISTS cupon (
 codigo VARCHAR(32) PRIMARY KEY,
 porcentaje INT NOT NULL,
 minimo DECIMAL(12,2) NOT NULL,
 vence DATE NOT NULL,
 limite INT NOT NULL,
 usos INT NOT NULL DEFAULT 0,
 activo BOOLEAN NOT NULL DEFAULT TRUE,
 CHECK (porcentaje BETWEEN 1 AND 30 AND minimo >= 0 AND limite > 0 AND usos BETWEEN 0 AND limite)
) ENGINE=InnoDB;

ALTER TABLE pedido ADD COLUMN IF NOT EXISTS codigo_cupon VARCHAR(32),
 ADD COLUMN IF NOT EXISTS descuento_cupon BIGINT,
 ADD COLUMN IF NOT EXISTS descuento_puntos BIGINT;

CREATE TABLE IF NOT EXISTS movimiento_puntos (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 usuario_id BIGINT NOT NULL,
 pedido_id BIGINT,
 motivo VARCHAR(40) NOT NULL,
 cantidad INT NOT NULL,
 restante INT NOT NULL DEFAULT 0,
 creado DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 vence DATE,
 FOREIGN KEY (usuario_id) REFERENCES usuario(usuario_id),
 INDEX saldo (usuario_id, vence, restante),
 INDEX historial (usuario_id, id),
 INDEX canje (pedido_id, motivo)
) ENGINE=InnoDB;

INSERT INTO movimiento_puntos(usuario_id, motivo, cantidad, restante, vence)
SELECT u.usuario_id, 'Saldo inicial', u.puntos, u.puntos, DATE_ADD(CURDATE(), INTERVAL 12 MONTH)
FROM usuario u WHERE u.puntos > 0 AND NOT EXISTS
 (SELECT 1 FROM movimiento_puntos m WHERE m.usuario_id=u.usuario_id);
