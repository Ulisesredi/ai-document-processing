# AI Document Processing

Backend en NestJS para convertir PDFs en datos estructurados mediante un modelo de IA. El objetivo del proyecto es que distintas aplicaciones puedan reutilizar el mismo flujo de procesamiento documental y definir qué datos necesitan mediante perfiles.

La API recibe un PDF y el tipo de documento. Lee el texto por página, solicita una extracción estructurada al modelo y valida la respuesta con el perfil seleccionado. Hoy está disponible el perfil `invoice`, que extrae los datos principales de una factura y genera una descripción breve.

El flujo actual admite PDFs con texto extraíble de hasta **5 MiB**. Los documentos escaneados que requieren OCR quedan fuera de esta versión.

## Desarrollo local

Usá Node.js 24 y ejecutá `npm ci`. Creá un archivo `.env` en la raíz con estas variables. Los valores del ejemplo corresponden a GroqCloud.

```dotenv
MODEL_ENDPOINT=https://api.groq.com/openai/v1/chat/completions
MODEL_ID=openai/gpt-oss-20b
MODEL_API_KEY=tu_clave
```

`MODEL_ENDPOINT` es la URL completa de Chat Completions. Para usar otro servicio o modelo, verificá que admita ese formato y salidas estructuradas con JSON Schema en modo estricto. El texto extraído del PDF se envía al proveedor configurado.

En producción (`NODE_ENV=production`), `MODEL_ENDPOINT` debe usar HTTPS. En desarrollo se permite HTTP. La aplicación valida las tres variables de modelo antes de abrir el puerto.

Iniciá el servidor con `npm run start:dev`. La API escucha en `http://localhost:3000` por defecto. Podés cambiar el puerto con `PORT`.

## Extraer una factura

Enviá `POST /extractions?type=invoice` con un archivo en el campo `file` de `multipart/form-data`. `type` es obligatorio y debe aparecer una sola vez con el identificador de un perfil registrado.

```bash
curl -F "file=@factura.pdf" "http://localhost:3000/extractions?type=invoice"
```

En PowerShell, usá `curl.exe`. En Postman, elegí **Body → form-data** y configurá `file` como tipo **File**.

Una extracción exitosa devuelve `200 OK`. El perfil `invoice` devuelve este formato:

```json
{
  "issuerName": "Comercio de Ejemplo S.A.",
  "invoiceNumber": "0001-00000042",
  "issuedOn": "2026-01-10",
  "dueOn": null,
  "currency": "ARS",
  "totalAmount": "15000.00",
  "summary": "Factura por la compra de un producto."
}
```

Las siete claves siempre están presentes. En este perfil, cada valor es texto o `null` cuando el documento no respalda un dato.

| Estado | Cuándo ocurre |
| --- | --- |
| `400 Bad Request` | Falta el archivo, su formato no corresponde a un PDF o `type` no es válido. |
| `413 Payload Too Large` | El archivo supera los 5 MiB. |
| `422 Unprocessable Entity` | El PDF no tiene texto extraíble. |
| `502 Bad Gateway` | Falla la llamada al proveedor o su respuesta no cumple el contrato. |
| `504 Gateway Timeout` | La llamada al proveedor supera los 10 segundos. |

## Agregar un perfil documental

1. Definí el perfil en [`src/extractions/model/profiles`](src/extractions/model/profiles). Usá `invoice` como referencia para armar las instrucciones, el esquema JSON y el parser que valida la respuesta en el backend.
2. Registrá el nuevo perfil con su identificador en [`profiles/index.ts`](src/extractions/model/profiles/index.ts).
3. Subí un PDF de ese tipo e indicá el identificador en `?type=...`. El resultado sigue el contrato del perfil elegido.

El [`PdfTextReader`](src/extractions/pdfTextReader.ts) recupera el texto, [`ExtractionsService`](src/extractions/extractions.service.ts) coordina el flujo y [`ModelClient`](src/extractions/model/model.client.ts) adapta la petición al proveedor. Los perfiles concentran las decisiones específicas de cada tipo de documento.

## Pruebas

- `npm test` ejecuta las pruebas unitarias.
- `npm run test:e2e` comprueba la carga y la extracción de PDFs con un proveedor simulado. Podés correr ambas suites sin una clave de API.
