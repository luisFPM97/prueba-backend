# Recordatorios de Facturas — Backend

API REST en Node.js/Express + MongoDB (Mongoose) que implementa el proceso de
recordatorios de facturas: revisa el estado de cada factura, envía el correo
correspondiente (SMTP configurable) y actualiza el estado en la base de datos.

## Lógica del proceso

- Factura en `primerrecordatorio` → se envía correo avisando el paso a
  segundo recordatorio → estado pasa a `segundorecordatorio`.
- Factura en `segundorecordatorio` → se envía correo avisando la
  desactivación → estado pasa a `desactivado`.
- El resto de estados (`pendiente`, `pagado`, `desactivado`) no se tocan.
- Funciona para cualquier número de clientes (datos de prueba: 3).

## Requisitos

- Node.js 18+
- MongoDB (local, Docker o Atlas)

## Variables de entorno (`.env`, ver `.env.example`)

| Variable | Descripción |
|---|---|
| `MONGODB_URI` | Cadena de conexión a MongoDB |
| `PORT` | Puerto del servidor (por defecto 4000) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Configuración SMTP por defecto. También se puede configurar en caliente desde la interfaz web (endpoint `/api/settings/email`), que tiene prioridad sobre estas variables. |

Si no hay SMTP configurado (ni por variables de entorno ni desde la interfaz),
los correos se simulan: quedan registrados en consola y en el log de
resultados del proceso, pero no se envían de verdad.

## Instalación y uso

```bash
cp .env.example .env     # ajusta MONGODB_URI
npm install
npm run seed               # crea 3 clientes y 6 facturas de ejemplo
npm run dev                 # http://localhost:4000
```

## Endpoints

- `GET /api/clients` — lista de clientes.
- `GET /api/invoices` — lista de facturas (filtros opcionales `estado`, `clienteId`).
- `GET /api/invoices/resumen` — conteo y monto total por estado.
- `POST /api/reminders/run` — ejecuta el proceso de recordatorios (opcional `{ "clienteId": "..." }`).
- `GET /api/settings/email` — configuración SMTP actual (sin exponer la contraseña).
- `PUT /api/settings/email` — actualiza la configuración SMTP.
- `POST /api/settings/email/test` — prueba la conexión SMTP configurada.

## Despliegue

Pensado para desplegarse en **Render** (u otro servicio Node.js), apuntando
`MONGODB_URI` a un cluster de **MongoDB Atlas**. Configura las variables de
entorno anteriores en el panel del servicio.
