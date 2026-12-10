import keycloak from "./keycloak";

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8081";

export default async function api(endpoint, { method = "GET", headers = {}, body } = {}) {
  const isFormData = body instanceof FormData;

  // renova o access token se faltar menos de 30s para expirar; se o refresh falhar, a sessao acabou
  try {
    await keycloak.updateToken(30);
  } catch {
    keycloak.login();
    throw new Error("Sessão expirada. Faça login novamente.");
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method,
    headers: {
      ...(body && !isFormData && { "Content-Type": "application/json" }),
      Authorization: `Bearer ${keycloak.token}`,
      ...headers,
    },
    body: body && !isFormData ? JSON.stringify(body) : body,
  });

  if (response.status === 401) {
    keycloak.login();
    throw new Error("Sessão expirada. Faça login novamente.");
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // o backend responde erros no formato ProblemDetail: { title, status, detail, ... }
    throw new Error(data?.detail ?? data?.title ?? `Erro ${response.status}`);
  }

  return data;
}
