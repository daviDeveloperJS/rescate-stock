# RescateStock

App web para negocios que venden alimentos. Registras tus productos con su fecha de vencimiento y la app te muestra cuáles urge vender y qué promoción ponerles.

Pruébala aquí: https://rescate-stock.vercel.app

Es una demo sin usuarios, así que todos ven los mismos productos.

## El problema

Cuando un producto se vence, el negocio pierde lo que pagó por él. Muchas veces se pudo vender con un descuento, pero nadie se dio cuenta a tiempo o no estaba claro cuánto rebajar. RescateStock ordena los productos por vencimiento y propone un descuento para cada uno.

## Qué hace

- Registra productos con nombre, cantidad, precio y fecha de vencimiento.
- Cuenta los días que faltan y muestra primero los que vencen antes.
- Sugiere un descuento o un 2x1, con el precio final y el ahorro.
- Te deja aceptar la promoción, poner otro porcentaje o mantener el precio normal.
- Guarda la promoción que aceptaste. Si después cambia la cantidad, el precio aprobado sigue igual.
- Permite editar la cantidad y eliminar productos. Los vencidos solo se pueden eliminar.

## Reglas de negocio

La urgencia depende de los días que faltan para el vencimiento:

| Días que faltan | Urgencia |
|---|---|
| 0 a 1 | Crítica |
| 2 a 3 | Alta |
| 4 a 7 | Moderada |
| 8 o más | Baja |

No se pueden registrar productos vencidos. El porcentaje que pone el usuario va de 1 a 99.

## Promoción sugerida

La promoción depende de los días y de la cantidad. Si queda poco tiempo y hay muchas unidades, el descuento es mayor.

| Días que faltan | Menos de 10 unidades | 10 a 19 | 20 o más |
|---|---|---|---|
| 0 a 1 | 40 % | 50 % | 60 % |
| 2 a 3 | 25 % | 35 % | 2x1 |
| 4 a 7 | 15 % | 20 % | 25 % |
| 8 o más | Ninguna | Ninguna | Ninguna |

## Ejemplos

Con productos de S/ 10.00:

| Producto | Cantidad | Vence en | Sugerencia | Precio |
|---|---|---|---|---|
| Leche | 5 | 1 día | 40 % | S/ 6.00 |
| Yogur | 25 | 3 días | 2x1 | S/ 10.00 por 2 unidades |
| Queso | 12 | 5 días | 20 % | S/ 8.00 |
| Arroz | 5 | 10 días | Ninguna | S/ 10.00 |

## Tecnologías

- **Página:** HTML, CSS y JavaScript
- **Servidor:** Node.js y Express
- **Base de datos:** PostgreSQL, en Neon
- **Publicación:** Vercel

## API

| Método | Ruta | Qué hace |
|---|---|---|
| GET | `/productos` | Lista los productos |
| GET | `/productos/:id` | Muestra un producto |
| POST | `/productos` | Registra un producto |
| PUT | `/productos/:id` | Cambia todos los datos de un producto |
| PATCH | `/productos/:id` | Cambia la cantidad o la decisión sobre la promoción |
| DELETE | `/productos/:id` | Elimina un producto |

Para registrar un producto se envía:

```json
{
  "Nombre": "Leche",
  "Cantidad": 5,
  "PrecioNormal": 10,
  "Vencimiento": "2027-01-10"
}
```

Si un dato no es válido, la API responde 400 con el motivo. Si el producto no existe, responde 404.

## Estructura del proyecto

```
server.js                   rutas y validaciones
db.js                       conexión a la base de datos
database/                   tabla y datos de ejemplo
public/
  index.html                página
  style.css                 estilos
  script.js                 formulario
  mostrarProductos.js       tarjetas de los productos
  validarProducto.js        validación del formulario
  calcularDias.js           días que faltan
  determinarUrgencia.js     urgencia
  recomendarPromocion.js    promoción sugerida
  calcularDescuento.js      precio y ahorro
```

## Autor

David Moscoso, estudiante de Ingeniería de Software
