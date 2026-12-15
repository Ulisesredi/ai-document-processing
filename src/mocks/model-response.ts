const groq_response = {
  id: 'chatcmpl-0c131bdc-9a38-4872-be31-5f1e13e48ef5',
  object: 'chat.completion',
  created: 1797287839,
  model: 'openai/gpt-oss-20b',
  choices: [
    {
      index: 0,
      message: {
        role: 'assistant',
        content:
          '{"issuerName":"Start.ar S.A.","invoiceNumber":"1001 - 00173587","issuedOn":"2024-09-25","dueOn":null,"currency":"ARS","totalAmount":"77943.00","summary":"Factura B por la compra de una tostadora Peabody PE-T8127 Inox y el flete asociado."}',
        reasoning:
          'We need extract data. Invoice: "FACTURA B Nº 1001 - 00173587" so invoiceNumber probably "1001 - 00173587" including dash and zeros. issuerName "Start.ar S.A." issuedOn 25/09/2024 convert to 2024-09-25. dueOn from "Fecha Vto:" next line shows "1" maybe quantity? Wait lines: "25/09/2024 Fecha Vto:" then next line "1 TOSTADORA...". Actually date? The format: "25/09/2024 Fecha Vto:" no date after. Then later "CAEA: VTO: 30/09/2024" but we must exclude CAE or CAEA dates. So we cannot use CAEA date. There is no explicit due date? "Fecha Vto:" line but no date after. Maybe dueOn null. totalAmount "$ 77,943.00" but we need decimal with dot no thousand separators. So "77943.00". Currency ARS. summary: Spanish one or two sentences with type of invoice and concept. Invoice type: "Factura B" maybe. Concept: "TOSTADORA PEABODY PE-T8127 INOX" plus Flete? But summary can be "Factura B por la compra de una tostadora Peabody PE-T8127 Inox y flete." That should be fine. Ensure JSON fields all included. Use compact JSON.',
      },
      logprobs: null,
      finish_reason: 'stop',
    },
  ],
  usage: {
    queue_time: 0.206846335,
    prompt_tokens: 624,
    prompt_time: 0.047017831,
    completion_tokens: 394,
    completion_time: 0.412990663,
    total_tokens: 1018,
    total_time: 0.460008494,
    completion_tokens_details: {
      reasoning_tokens: 306,
    },
  },
  usage_breakdown: null,
  system_fingerprint: 'fp_d23c14756c',
  x_groq: {
    id: 'req_01m9vb80nrefgv1agdrzz0nxq2',
    seed: 593713695,
  },
  service_tier: 'on_demand',
};

export default groq_response;
