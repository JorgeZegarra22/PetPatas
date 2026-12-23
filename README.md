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

## Arquitectura

```mermaid
flowchart LR
    A[React] -->|REST · JWT| B[Spring Boot]
    B -->|Spring Data JPA| C[(MariaDB)]
    B -->|Checkout| D[Stripe]
    D -->|Webhook| B
    B -->|WebSocket| A
```
