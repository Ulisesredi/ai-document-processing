# AI Document Processing

A NestJS API that uses an AI model to extract structured data from PDFs. This repository is a starting point for other projects. Each fork can add document types through profiles and reuse the same upload, reading, and extraction flow.

The included `invoice` profile extracts key invoice fields and generates a short summary. Each request selects a document type with the `type` query parameter. Environment variables configure the provider and model.

The current flow accepts PDFs with extractable text up to **5 MiB**. OCR for scanned documents is planned as a future enhancement.

## Architecture

| Component | Responsibility |
| --- | --- |
| [ExtractionsController](src/extractions/extractions.controller.ts) | Receives the upload, validates the PDF, and checks that `type` matches a registered profile. |
| [PdfTextReader](src/extractions/pdfTextReader.ts) | Reads the PDF and returns the text with its page number. |
| [ExtractionsService](src/extractions/extractions.service.ts) | Prepares the text by page and selects the extraction profile. |
| [ModelClient](src/extractions/model/model.client.ts) | Sends the prompt and JSON Schema to the model, handles provider errors, and parses the response with the selected profile. |

Each [profile](src/extractions/model/profiles/index.ts) defines a `prompt`, a `schema`, and a `parse` function. The `invoice` profile uses a single Zod schema to infer the TypeScript type, generate the JSON Schema sent to the model, and validate the response on the server. Validation checks the response structure. Compare the extracted values with the PDF to assess accuracy.

## Getting started from a fork

Use **Node.js 24.15.0 or a later 24.x release**. Fork the repository, clone your fork, and install the dependencies.

```bash
git clone YOUR_FORK_URL ai-document-processing
cd ai-document-processing
npm ci
```

Copy [`.env.sample`](.env.sample) to `.env` and fill in the variables. The example values are for GroqCloud.

```dotenv
MODEL_ENDPOINT=https://api.groq.com/openai/v1/chat/completions
MODEL_ID=openai/gpt-oss-20b
MODEL_API_KEY=your_api_key
```

`MODEL_ENDPOINT` is the full Chat Completions URL. To use a different service or model, check that it supports that API format and strict structured outputs with JSON Schema. The API sends the text extracted from the PDF to the configured provider.

In production (`NODE_ENV=production`), `MODEL_ENDPOINT` must use HTTPS. Development also supports HTTP. The app validates all three model settings before it starts listening.

Start the server with `npm run start:dev`. The API listens on `http://localhost:3000` by default. Set `PORT` to use a different port.

## Extract an invoice

Send a `POST` request to `/extractions?type=invoice` with a PDF in the `file` field of a `multipart/form-data` request. Include the `type` query parameter exactly once with the ID of a registered profile.

```bash
curl -F "file=@invoice.pdf" "http://localhost:3000/extractions?type=invoice"
```

In PowerShell, use `curl.exe`. In Postman, select **Body → form-data** and set the `file` field type to **File**.

A successful extraction returns `200 OK`. The `invoice` profile returns a response in this format.

```json
{
  "issuerName": "Example Store S.A.",
  "invoiceNumber": "0001-00000042",
  "issuedOn": "2026-01-10",
  "dueOn": null,
  "currency": "ARS",
  "totalAmount": "15000.00",
  "summary": "Invoice for the purchase of a product."
}
```

All seven keys are always present. In this profile, each value is a string or `null` when the document does not provide the data.

| Status | When it occurs |
| --- | --- |
| `400 Bad Request` | The file is missing, the file is not a PDF, or `type` is invalid. |
| `413 Payload Too Large` | The file exceeds 5 MiB. |
| `422 Unprocessable Entity` | The PDF has no extractable text. |
| `502 Bad Gateway` | The provider request fails or its response does not match the contract. |
| `504 Gateway Timeout` | The provider request exceeds 10 seconds. |

## Add a document type

1. **Define the contract.** Create a directory for the document type under [`profiles`](src/extractions/model/profiles). For example, `certificate` could include `holder`, `issuedOn`, and `dueOn`. Use a strict Zod object to derive the TypeScript type, JSON Schema, and parser. If a value may be absent from the PDF, keep its key required and allow `null`. See [`invoice.schema.ts`](src/extractions/model/profiles/invoice/invoice.schema.ts).
2. **Write the prompt.** Explain what each field means, where to find it in the document, and how to represent it. See [`invoice.prompt.ts`](src/extractions/model/profiles/invoice/invoice.prompt.ts).
3. **Register the profile.** Add `certificate` to the `profiles` object with its `prompt`, `schema`, and `parse` function. The identifier then becomes available on the existing extraction route. See [`profiles/index.ts`](src/extractions/model/profiles/index.ts).
4. **Try a sample PDF.** Upload a document using the new `type` and compare the result with the source. Include a document with a missing value to check how the response represents it.

```bash
curl -F "file=@certificate.pdf" "http://localhost:3000/extractions?type=certificate"
```

## Future enhancement · OCR

To support scanned and mixed PDFs, preserve the original page numbers and apply OCR to pages without extractable text. The extractor would continue to receive text by page.

For an initial trial, render the relevant pages with `pdf-parse` and process them with Tesseract. Use a scanned invoice and a mixed PDF to measure latency and check the invoice number, date, and total against the originals. If a future project needs managed OCR on AWS, evaluate Amazon Textract and its asynchronous S3 workflow for multipage PDFs.

## Tests

- `npm test` runs the unit tests.
- `npm run test:e2e` verifies PDF uploads and extraction with a mocked provider. Both suites run without an API key.
