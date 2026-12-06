# Miguel Oyola · Libros

Web de los libros del pastor Miguel Oyola (iglesia Cita con la Vida). Sitio estático: `index.html` + `media/`, sin frameworks. El libro 3D usa Three.js r128 desde cdnjs.

## Probar en la compu

Abrí la carpeta con un servidor local (la tapa 3D no carga con doble clic por seguridad del navegador):

```
npx serve .
```

## Publicar

`npx vercel --prod`

## Configuración (arriba del script en `index.html`)

- `CONFIG.whatsapp`: número que recibe los pedidos, con código de país y sin `+` (ej. `5493511234567`). **Hoy tiene uno de ejemplo.**
- `CONFIG.precio`: $15.000 por libro.
- `ENVIO.zonas`: precio estimado de envío por zona (sucursal y domicilio) para un libro. `ENVIO.extra` es lo que suma cada libro adicional. **Son valores de ejemplo**, hay que ajustarlos con las tarifas reales.
- `PROVINCIAS`: a qué zona pertenece cada provincia.
- `LIBROS`: títulos, fotos y descripciones. Las descripciones son provisorias: reemplazarlas por las sinopsis oficiales de cada libro.

## Envíos: APIs para más adelante

La función `cotizarEnvio()` es la única que hay que cambiar para pasar del estimado a un precio real. Como las APIs piden credenciales privadas, la consulta tiene que hacerse desde un backend chico (por ejemplo una función serverless de Vercel), nunca desde el navegador.

| Opción | ¿Tiene API? | Qué hace falta |
|---|---|---|
| **Correo Argentino (MiCorreo / Paq.ar)** | Sí. `POST /token` → `POST /rates` con CP origen, CP destino, peso y medidas. Devuelve precio a domicilio y a sucursal. | Cuenta MiCorreo (DNI o CUIT), pedir credenciales de API a Correo Argentino (test y producción por separado) y el `customerId`. |
| **Andreani** | Sí (developers.andreani.com), cotiza y genera etiquetas. | Contrato comercial con Andreani (número de cliente y contrato). Pensado para volumen. |
| **Envia.com** | Sí, una sola API con sandbox gratis que cotiza varios correos. | Cuenta en Envia. Opera en Argentina; confirmar qué correos tiene disponibles. |

Recomendación: empezar con **Correo Argentino MiCorreo**, que no exige contrato y tiene precio para sucursal y domicilio.
