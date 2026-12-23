# PetPatas

Tienda para mascotas con catálogo por especie, servicios, carrito y seguimiento de pedidos.

[Frontend](frontend) · React 19, JavaScript y Vite  
[Backend](backend) · Java 21, Spring Boot y Maven  
Base de datos · MariaDB

![Inicio de PetPatas](docs/capturas/inicio.jpg)

| Catálogo | Detalle del producto |
| --- | --- |
| ![Catálogo](docs/capturas/catalogo.jpg) | ![Producto](docs/capturas/producto.jpg) |
| **Servicios** | **Detalle del servicio** |
| ![Servicios](docs/capturas/servicios.jpg) | ![Baño y corte](docs/capturas/servicio.jpg) |

## Pago con Stripe

Pedido #4 · S/ 39,90 · Tarjeta de prueba terminada en 4242.

| Stripe Checkout | Confirmación en la tienda |
| --- | --- |
| ![Pago con tarjeta](docs/capturas/stripe.png) | ![Pago confirmado](docs/capturas/pago-confirmado.png) |

### Cliente · Mis pedidos

![Pedido PED-4 pagado con Stripe](docs/capturas/pedido-cliente.png)

### Administrador · Gestión de pedidos

![Pedido número 4 con pago confirmado](docs/capturas/pedido-admin.png)

### Panel de ventas

![Ventas por categoría y pedidos por estado](docs/capturas/panel.png)

## PetPuntos y cupones

Cada S/ 10 pagados suman 1 PetPunto al entregar el pedido. Cada punto vale S/ 0,10 y vence a los 12 meses. Se puede usar desde un punto y combinarlo con un cupón hasta descontar el 30 %.

En el pedido #6, el cupón descontó S/ 3,99 y un punto descontó S/ 0,10. El total pasó de S/ 39,90 a **S/ 35,81**.

| Cupones del administrador | Canje antes de pagar |
| --- | --- |
| ![Límite de usos, compra mínima y vencimiento](docs/capturas/cupones.png) | ![Cupón y canje de un PetPunto](docs/capturas/canje.png) |
| **Stripe Checkout** | **Pago confirmado** |
| ![Pago de prueba por S/ 35,81](docs/capturas/stripe-puntos.png) | ![Confirmación del pedido 6](docs/capturas/confirmacion-puntos.png) |

### Pedido entregado y saldo

El cliente tenía 4 puntos, usó 1 y ganó 3 al retirar el pedido. Saldo final de **6 PetPuntos**. El pedido #5 venció sin pagarse y el punto reservado volvió al saldo.

![Descuentos del pedido entregado](docs/capturas/pedido-puntos.png)

![Historial de canje, devolución y puntos ganados](docs/capturas/petpuntos.png)

Para actualizar una base de MariaDB existente, ejecuta [006-petpuntos.sql](backend/database/006-petpuntos.sql) después de crear las tablas de la tienda y antes de aceptar pedidos.

## Arquitectura

```mermaid
flowchart LR
    A[React] -->|REST · JWT| B[Spring Boot]
    B -->|Spring Data JPA| C[(MariaDB)]
    B -->|Checkout| D[Stripe]
    D -->|Webhook| B
    B -->|WebSocket| A
```
