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

Stripe confirmó el pago de S/ 39,90 con la tarjeta de prueba terminada en 4242.

![Pago con tarjeta en Stripe Checkout](docs/capturas/stripe.png)

## Arquitectura

```mermaid
flowchart LR
    A[React] -->|REST · JWT| B[Spring Boot]
    B -->|Spring Data JPA| C[(MariaDB)]
    B -->|Checkout| D[Stripe]
    D -->|Webhook| B
    B -->|WebSocket| A
```

