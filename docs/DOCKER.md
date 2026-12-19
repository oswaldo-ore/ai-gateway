# Levantar AI Gateway con Docker Compose

Necesitas Docker Desktop o Docker Engine con **Compose v2** (`docker compose version`). Compose ejecuta AdonisJS y PostgreSQL 17; no necesitas Node.js ni PostgreSQL instalados en el host. Ejecuta los comandos desde la raíz del repositorio. Si prefieres usar el entorno nativo, consulta el [README local](../README.md#desarrollo-local-sin-docker).

## 1. Configura el entorno

En PowerShell, copia la plantilla si no existe el archivo de entorno y genera una clave sin depender de Node.js:

```powershell
if (-not (Test-Path apps/backend/.env)) {
  Copy-Item apps/backend/.env.example apps/backend/.env
}
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$rng.Dispose()
[Convert]::ToBase64String($bytes)
```

En `apps/backend/.env`, pega la clave generada en `APP_KEY` y elige un valor para `DB_PASSWORD`. Mantén los demás valores de la plantilla; para el acceso desde tu navegador, confirma estos:

```dotenv
PORT=3333
HOST_PORT=3333
APP_URL=http://localhost:3333
APP_KEY=
SESSION_DRIVER=file
DB_USER=ai_gateway
DB_PASSWORD=
DB_DATABASE=ai_gateway
INTEGRATION_NETWORK=ai-gateway-integration
```

Compose configura `DB_HOST=postgres` y el puerto interno de PostgreSQL. No publica la base de datos en el host. Si `3333` ya está ocupado, cambia `HOST_PORT` y el puerto de `APP_URL` al mismo valor. Si reutilizas un volumen existente, conserva las credenciales con las que se inicializó PostgreSQL.

## 2. Construye, migra y arranca

Crea la red de integración solo la primera vez. Usa el mismo nombre que configuraste en `INTEGRATION_NETWORK`.

```powershell
docker network create ai-gateway-integration

docker compose --env-file apps/backend/.env config --quiet
docker compose --env-file apps/backend/.env build backend
docker compose --env-file apps/backend/.env up -d --wait postgres
docker compose --env-file apps/backend/.env run --rm backend node ace.js migration:run --force --no-schema-generate
docker compose --env-file apps/backend/.env up -d --wait backend
```

## 3. Crea el administrador y abre el panel

```powershell
docker compose --env-file apps/backend/.env exec backend node ace.js admin:create admin@example.test
```

El CLI pide la contraseña y su confirmación sin mostrarlas. Abre **[http://localhost:3333/admin/login](http://localhost:3333/admin/login)** e inicia sesión. Para probar el flujo completo, crea un proyecto desde **Projects** y guarda el token de su recibo de una sola vez.

Usa `localhost` para la prueba en el mismo equipo. El contenedor usa cookies de sesión `Secure`; para acceder desde otro equipo necesitarías configurar HTTPS y una URL accesible.

## Verificar, detener y volver a arrancar

```powershell
docker compose --env-file apps/backend/.env ps
docker compose --env-file apps/backend/.env exec backend node ace.js migration:status
docker compose --env-file apps/backend/.env logs -f backend
```

También puedes consultar [http://localhost:3333/health](http://localhost:3333/health). Para detener los servicios y volver a arrancarlos:

```powershell
docker compose --env-file apps/backend/.env down
docker compose --env-file apps/backend/.env up -d --wait
```

`down` conserva la base de datos en el volumen `pgdata`. No uses `down -v` si quieres conservar administradores, proyectos y credenciales. Si actualizas el código, vuelve a ejecutar la construcción y las migraciones antes de arrancar el backend.
