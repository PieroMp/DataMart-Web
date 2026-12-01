# Data Mart de Medicamentos · Centro Quirúrgico HJCH

Página web del proyecto del curso Inteligencia de Negocios (UTP, Grupo 1).
Sitio estático: HTML, CSS y JavaScript, sin dependencias.

## Estructura

```
hjch-web/
├── index.html        Página principal
├── css/estilos.css   Diseño (paleta celeste y blanco)
├── js/datos.js       Datos del proyecto y enlace de Power BI
├── js/app.js         Interacción: arquitectura, modelo, ETL, calculadora RFM
└── img/favicon.svg   Ícono
```

## Abrir en Visual Studio Code

1. Archivo → Abrir carpeta → `hjch-web`.
2. Instala la extensión **Live Server** (Ritwick Dey).
3. Clic derecho en `index.html` → **Open with Live Server**.

## Cambiar el tablero de Power BI

El enlace está en `js/datos.js`, en la constante `POWERBI_URL`.
Se obtiene en app.powerbi.com → informe → Archivo → Insertar informe → Publicar en la web.

## Publicar en Vercel

1. Sube la carpeta a un repositorio de GitHub.
2. En vercel.com → Add New → Project → importa el repositorio → Deploy.
No requiere configuración.
