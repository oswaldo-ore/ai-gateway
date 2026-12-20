# AI Gateway

Gateway de integración con un panel para administrar proyectos, configuración del agente y credenciales. AdonisJS sirve el panel Inertia + React desde `apps/backend`.

- **Sin Docker:** sigue los pasos de este README.
- **Con Docker:** sigue la [guía de Docker Compose](docs/DOCKER.md) para levantar el Gateway y PostgreSQL 17, aplicar las migraciones y conectar Evolution y Gemini. La [verificación de MCP](docs/DOCKER.md#verifica-el-servidor-mcp) comprueba desde el contenedor que el catálogo del servidor es accesible, sin ejecutar herramientas.

## Desarrollo local sin Docker

Los ejemplos usan PowerShell en Windows. Necesitas [Node.js 24 o superior](https://nodejs.org/en/download) y [PostgreSQL 17](https://www.postgresql.org/download/windows/) en ejecución.

### 1. Prepara PostgreSQL

Abre **SQL Shell (psql)** de PostgreSQL 17 e inicia sesión como `postgres`. Si `psql` en tu terminal apunta a otra versión, usa el SQL Shell de la versión 17. Ejecuta estos comandos una sola vez:

```sql
CREATE ROLE ai_gateway LOGIN;
\password ai_gateway
CREATE DATABASE ai_gateway OWNER ai_gateway;
\q
```

### 2. Configura el entorno

Desde la raíz del repositorio, crea `apps/backend/.env` si aún no existe y genera una clave para `APP_KEY`:

```powershell
if (-not (Test-Path apps/backend/.env)) {
  Copy-Item apps/backend/.env.example apps/backend/.env
}
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

En `apps/backend/.env`, pega la clave generada y la contraseña que elegiste en PostgreSQL. Conserva las demás variables de la plantilla.

```dotenv
NODE_ENV=development
HOST=localhost
PORT=3333
APP_URL=http://localhost:3333
APP_KEY=
SESSION_DRIVER=file
DB_HOST=127.0.0.1
DB_PORT=5432
DB_USER=ai_gateway
DB_PASSWORD=
DB_DATABASE=ai_gateway
```

Si PostgreSQL 17 usa otro puerto, cambia `DB_PORT`. Los campos `APP_KEY` y `DB_PASSWORD` deben quedar completos antes de arrancar.

### 3. Instala, migra y arranca

```powershell
npx --yes npm@10.9.4 ci
cd apps/backend
node ace migration:run
node ace admin:create admin@example.test
npm run dev
```

El comando `admin:create` pide la contraseña y su confirmación sin mostrarlas. Ejecútalo solo al crear la cuenta. En los siguientes arranques basta con `npm run dev` desde `apps/backend`; aplica `node ace migration:run` si hay migraciones nuevas.

### 4. Abre el panel

- **Panel:** [http://localhost:3333/admin/login](http://localhost:3333/admin/login)
- **Salud del backend:** [http://localhost:3333/health](http://localhost:3333/health). Con PostgreSQL disponible, devuelve `{"status":"ok"}`.

Inicia sesión y abre **Projects → Create project** para probar el flujo. Al crear un proyecto, guarda el token del recibo: el secreto se muestra una sola vez. No necesitas iniciar un segundo servidor frontend.

## Referencias

- [Comandos y administración del backend](apps/backend/README.md)
- [Estándares del backend](docs/backend/README.md)
- [Instrucciones para agentes](AGENTS.md)
