package com.grupo8.petshop.service.imp;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;
import static org.junit.jupiter.api.Assertions.*;

class CuponesTest {
    private final Cupones.Cupon diez = new Cupones.Cupon("DIEZ",10,BigDecimal.TEN, LocalDate.now(),1,0,true);
    @Test void combinaDesdeUnPunto() {
        var oferta = Cupones.cotizar(diez,3990,1,4);
        assertEquals(3581,oferta.totalCentimos());
        assertEquals(399,oferta.cuponCentimos());
        assertEquals(3,oferta.ganancia());
        assertEquals(10,oferta.puntosCentimos());
    }
    @Test void redondeoYTope() {
        assertEquals(100,Cupones.cotizar(diez,1004,0,40).cuponCentimos());
        assertEquals(101,Cupones.cotizar(diez,1005,0,40).cuponCentimos());
        assertEquals(700,Cupones.cotizar(diez,1000,20,100).totalCentimos());
        assertThrows(ResponseStatusException.class,()->Cupones.cotizar(diez,1000,21,100));
    }
    @Test void compruebaSaldoYMinimo() {
        assertThrows(ResponseStatusException.class,()->Cupones.cotizar(diez,999,0,10));
        assertThrows(ResponseStatusException.class,()->Cupones.cotizar(null,3990,2,1));
        assertEquals(3980,Cupones.cotizar(null,3990,1,1).totalCentimos());
    }
    @Test void rechazaCuponNoDisponible() {
        for (var c : java.util.List.of(
            new Cupones.Cupon("A",10,BigDecimal.ZERO,LocalDate.now().minusDays(1),1,0,true),
            new Cupones.Cupon("B",10,BigDecimal.ZERO,LocalDate.now(),1,1,true),
            new Cupones.Cupon("C",10,BigDecimal.ZERO,LocalDate.now(),1,0,false)))
            assertThrows(ResponseStatusException.class,()->Cupones.cotizar(c,3990,0,0));
    }
}
