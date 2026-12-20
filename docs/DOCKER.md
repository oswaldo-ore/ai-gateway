# Levantar AI Gateway con Docker Compose

Necesitas Docker Desktop o Docker Engine con **Compose v2** (`docker compose version`). Compose ejecuta AdonisJS y PostgreSQL 17; no necesitas Node.js ni PostgreSQL instalados en el host. Ejecuta los comandos desde la raíz del repositorio. Si prefieres usar el entorno nativo, consulta el [README local](../README.md#desarrollo-local-sin-docker).

El Gateway ejecuta su cola pg-boss en PostgreSQL. Si Evolution usa Redis, ese Redis forma parte de la instalación de Evolution. Gemini y los servidores MCP se conectan por sus URLs; no se crean en este Compose.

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

Para usar WhatsApp y el agente, completa también estas variables en `apps/backend/.env`:

| Variable | Valor |
|---|---|
| `GOOGLE_API_KEY` | Clave de Gemini para generar respuestas. |
| `F05_MAX_TOOL_CALLS` | Límite de llamadas MCP por ejecución del agente, de `1` a `10`. El valor predeterminado es `10`. |
| `EVOLUTION_API_URL` | URL de Evolution alcanzable desde el contenedor. Si ambos comparten una red Docker, usa el alias y puerto de Evolution en esa red. |
| `EVOLUTION_API_KEY` | Clave de la API de Evolution que permite al Gateway administrar instancias y enviar mensajes. |
| `EVOLUTION_WEBHOOK_SECRET` | Secreto compartido para autenticar los webhooks de Evolution. |

El Gateway registra el webhook en `APP_URL` + `/api/v1/webhooks/evolution`. Usa un `APP_URL` alcanzable desde Evolution antes de provisionar la cuenta; el ejemplo con `localhost` sirve para abrir el panel en el host. `localhost` dentro de un contenedor apunta a ese mismo contenedor. En una red compartida, el Gateway queda disponible para otros contenedores como `http://ai-gateway:3333` si conservas el puerto interno de ejemplo.

## 2. Construye, migra y arranca

Usa el mismo nombre de red que configuraste en `INTEGRATION_NETWORK`. Si vas a conectar con Evolution por alias, usa la red externa que ambos comparten.

```powershell
$network = 'ai-gateway-integration'
docker network inspect $network 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) { docker network create $network }

docker compose --env-file apps/backend/.env config --quiet
docker compose --env-file apps/backend/.env build backend
docker compose --env-file apps/backend/.env up -d --wait postgres
docker compose --env-file apps/backend/.env run --rm backend node ace.js migration:run --force --no-schema-generate
docker compose --env-file apps/backend/.env up -d --wait backend
```

El último comando espera a que `/health` confirme que el backend responde con PostgreSQL disponible.

## 3. Crea el administrador y abre el panel

```powershell
docker compose --env-file apps/backend/.env exec backend node ace.js admin:create admin@example.test
```

El CLI pide la contraseña y su confirmación sin mostrarlas. Abre **[http://localhost:3333/admin/login](http://localhost:3333/admin/login)** e inicia sesión. Para probar el flujo completo, crea un proyecto desde **Projects** y guarda el token de su recibo de una sola vez.

Usa `localhost` para la prueba en el mismo equipo. El contenedor usa cookies de sesión `Secure`; para acceder desde otro equipo necesitarías configurar HTTPS y una URL accesible.

## Verifica el servidor MCP

En **Projects → Edit project**, configura el endpoint MCP HTTPS que publica las herramientas de ese proyecto. Guardar el proyecto no consulta el catálogo. Usa la URL exacta del MCP desde el contenedor; pertenecer a la red de integración no habilita HTTP ni destinos privados para MCP en producción.

Para comprobar la conexión y el catálogo sin ejecutar herramientas, usa el mismo cliente MCP del Gateway dentro del contenedor. Sustituye la URL de ejemplo por el endpoint del proyecto:

```powershell
$mcpEndpoint = 'https://mcp.example.com/mcp'
@'
import { MastraMcpClient } from "./src/modules/projects/infrastructure/clients/mastra_mcp.client.js"

const result = await new MastraMcpClient(false).discover(process.env.MCP_VERIFY_URL)
if (result.status !== "ok") {
  console.error(`MCP: ${result.status}`)
  process.exitCode = 1
} else {
  console.log(`MCP: ${result.tools.length} herramienta(s)`)
  for (const { name } of result.tools) console.log(name)
}
'@ | docker compose --env-file apps/backend/.env exec -T -e "MCP_VERIFY_URL=$mcpEndpoint" backend node --input-type=module
```

Comprueba que aparezcan las herramientas públicas que esperas para el proyecto. Si devuelve `authorizationRequired`, ese endpoint requiere autenticación y no es la superficie pública para esta fase. `connectionFailed` indica que debes revisar la URL, el alcance de red y las restricciones de transporte. Para verificar además el recorrido desde WhatsApp, prueba luego una herramienta de lectura inocua publicada con `readOnlyHint: true`.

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
