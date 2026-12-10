const BASE_URL = "http://localhost:8081";

export default async function api(endpoint, { method = "GET", headers = {}, body } = {}) {
  const isFormData = body instanceof FormData;

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method,
    headers: {
      ...(body && !isFormData && { "Content-Type": "application/json" }),
      ...headers,
    },
    body: body && !isFormData ? JSON.stringify(body) : body,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // o backend responde erros no formato ProblemDetail: { title, status, detail, ... }
    throw new Error(data?.detail ?? data?.title ?? `Erro ${response.status}`);
  }

  return data;
}
