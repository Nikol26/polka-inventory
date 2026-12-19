import axios from "axios";

const http = axios.create({
  baseURL: "/api/products",
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

// Все операции каталога используют одну настройку адреса и обработку ошибок.
export async function api(path = "", options = {}) {
  try {
    const response = await http.request({ url: path, ...options });
    return response.status === 204 ? null : response.data;
  } catch (error) {
    if (!axios.isAxiosError(error)) throw error;

    const result = error.response?.data;
    const fields = Array.isArray(result?.fields)
      ? result.fields.map((field) => field.field + " — " + field.message).join("; ")
      : "";
    let message;
    if (error.response) {
      message = result?.message || "Не удалось выполнить запрос. Повторите попытку.";
      if (fields) message += ": " + fields;
    } else if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      message = "Сервер не ответил вовремя. Повторите попытку.";
    } else {
      message = "Не удалось связаться с сервером. Проверьте, запущен ли main.py.";
    }
    throw new Error(message, { cause: error });
  }
}
