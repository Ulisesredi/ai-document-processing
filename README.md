# AI Document Processing

API en NestJS para extraer datos estructurados de PDFs con un modelo de IA. Este repositorio sirve como punto de partida para otros proyectos. Cada fork puede incorporar sus propios tipos de documento mediante perfiles y reutilizar el flujo de carga, lectura y extracción.

El perfil incluido, `invoice`, extrae los datos principales de una factura y genera una descripción breve. El tipo de documento se elige en cada petición con `type`. El proveedor y el modelo se configuran por entorno.

El flujo actual admite PDFs con texto extraíble de hasta **5 MiB**. Los documentos escaneados que requieren OCR quedan fuera de esta versión.

## Arquitectura

| Componente | Responsabilidad |
| --- | --- |
| [ExtractionsController](src/extractions/extractions.controller.ts) | Recibe la carga, valida el PDF y comprueba que `type` corresponda a un perfil registrado. |
| [PdfTextReader](src/extractions/pdfTextReader.ts) | Lee el PDF y devuelve el texto con su número de página. |
| [ExtractionsService](src/extractions/extractions.service.ts) | Prepara el texto por página y selecciona el perfil para la extracción. |
| [ModelClient](src/extractions/model/model.client.ts) | Envía el prompt y el JSON Schema al modelo, maneja los errores del proveedor y aplica el parser del perfil a la respuesta. |

Cada [perfil](src/extractions/model/profiles/index.ts) reúne un `prompt`, un `schema` y una función `parse`. El perfil `invoice` define el contrato una sola vez en Zod y de ahí deriva el tipo TypeScript, el JSON Schema enviado al modelo y la validación en el servidor. Esa validación comprueba la forma de la respuesta. La exactitud de los datos se evalúa comparándolos con el PDF.

## Empezar desde un fork

Para ejecutar el proyecto, usá **Node.js 24.15.0 o posterior dentro de la rama 24**. Creá un fork, clonalo e instalá las dependencias.

```bash
git clone URL_DE_TU_FORK ai-document-processing
cd ai-document-processing
npm ci
```

Copiá [`.env.sample`](.env.sample) a `.env` y completá las variables. Los valores del ejemplo corresponden a GroqCloud.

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

## Agregar un tipo de documento

1. **Definí el contrato.** Creá una carpeta para el tipo en [`profiles`](src/extractions/model/profiles). Por ejemplo, `certificate` puede definir `holder`, `issuedOn` y `dueOn`. Usá [`invoice.schema.ts`](src/extractions/model/profiles/invoice/invoice.schema.ts) como referencia para declarar un objeto estricto de Zod y derivar el tipo, el JSON Schema y el parser. Si un dato puede faltar en el PDF, mantené su clave obligatoria y admití `null`.
2. **Escribí el prompt.** Describí qué significa cada campo, de qué parte del documento debe salir y cómo representarlo. Podés tomar como referencia [`invoice.prompt.ts`](src/extractions/model/profiles/invoice/invoice.prompt.ts).
3. **Registrá el perfil.** En [`profiles/index.ts`](src/extractions/model/profiles/index.ts), agregá `certificate` al objeto `profiles` con su `prompt`, `schema` y `parse`. El identificador queda disponible en la misma ruta de extracción.
4. **Probalo con un PDF de ejemplo.** Enviá una carga con el nuevo `type` y compará el resultado con el documento. Incluí un caso con un dato ausente para verificar cómo se representa.

```bash
curl -F "file=@certificado.pdf" "http://localhost:3000/extractions?type=certificate"
```

## Pruebas

- `npm test` ejecuta las pruebas unitarias.
- `npm run test:e2e` comprueba la carga y la extracción de PDFs con un proveedor simulado. Podés correr ambas suites sin una clave de API.
