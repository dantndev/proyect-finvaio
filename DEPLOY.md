# Guía de Despliegue (Deployment) - Finvaio

Esta guía te ayudará a desplegar el backend y la base de datos de Finvaio en la nube utilizando servicios gratuitos y escalables.

## 1. Base de Datos (Neon.tech)

Neon es un servicio de PostgreSQL serverless gratuito y fácil de usar.

1.  Ve a [Neon.tech](https://neon.tech) y crea una cuenta.
2.  Crea un nuevo proyecto (e.g., `finvaio-db`).
3.  Copia la **Connection String** (se ve como `postgres://user:pass@host/db?sslmode=require`).
4.  Ve a la pestaña "SQL Editor" en Neon y pega el contenido del archivo `server/db/schema.sql` para crear las tablas.

## 2. Backend API (Render.com)

Render permite desplegar servicios web (Node.js) fácilmente.

1.  Sube este código a un repositorio de GitHub (si no lo has hecho).
2.  Ve a [Render.com](https://render.com) y crea una cuenta.
3.  Haz clic en **"New +"** y selecciona **"Web Service"**.
4.  Conecta tu repositorio de GitHub.
5.  Configura el servicio:
    *   **Name:** `finvaio-api`
    *   **Runtime:** Node
    *   **Build Command:** `npm install` (Esto instalará dependencias en la raíz y en `server/` si es necesario, asegúrate de que `package.json` esté en `server/` o raíz. *Nota: En este proyecto, el `package.json` del backend está en `server/`. Configura el **Root Directory** en Render como `server`*).
    *   **Start Command:** `node index.js`
6.  -
7.  Haz clic en **"Create Web Service"**.

Render desplegará tu API y te dará una URL (e.g., `https://finvaio-api.onrender.com`).

## 3. Conectar Frontend con Backend

Una vez que tengas la URL de tu API en Render:

1.  Edita el archivo `js/config.js` en tu código local.
2.  Cambia la variable `API_BASE_URL` para que apunte a tu servicio en Render cuando esté en producción, o usa la lógica automática existente si el dominio coincide.

```javascript
// Ejemplo manual si es necesario
const API_BASE_URL = 'https://finvaio-api.onrender.com/api';
```

3.  Si despliegas el Frontend (HTML/JS) en un servicio de hosting estático (como Vercel, Netlify o GitHub Pages), asegúrate de que apunte a esta URL de backend.

---

### Ejecución Local

Para probar todo en tu computadora:

1.  Instala dependencias:
    ```bash
    cd server
    npm install
    ```
2.  Crea un archivo `.env` en la carpeta `server/` con tus credenciales locales o de Neon:
    ```env
    DATABASE_URL=postgres://tu_usuario_local:password@localhost:5432/finvaio
    JWT_SECRET=secreto_local
    ```
3.  Inicia el servidor:
    ```bash
    npm start
    ```
4.  Abre `index.html` en tu navegador (o usa un servidor estático como `python3 -m http.server`).
