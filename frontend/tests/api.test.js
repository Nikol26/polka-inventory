import assert from "node:assert/strict";
import test from "node:test";
import { AxiosError } from "axios";
import { api } from "../src/api.js";

function reply(config, data, status = 200) {
  return { config, data, status, statusText: "", headers: {} };
}

test("GET uses the shared API address and returns decoded products", async () => {
  const products = [{ id: 7, name: "Шампунь", price: "499.00", quantity: 3 }];
  const result = await api("", {
    adapter: async (config) => {
      assert.equal(config.method, "get");
      assert.equal(config.baseURL, "/api/products");
      assert.equal(config.url, "");
      assert.equal(config.timeout, 10000);
      return reply(config, JSON.stringify(products));
    },
  });
  assert.deepEqual(result, products);
});

test("POST and PUT send JSON with integer quantity and string price", async () => {
  for (const [method, path] of [["POST", ""], ["PUT", "/7"]]) {
    const product = { name: "Шампунь", quantity: 3, price: "499.00" };
    const saved = await api(path, {
      method,
      data: product,
      adapter: async (config) => {
        assert.equal(config.method, method.toLowerCase());
        assert.equal(config.url, path);
        assert.equal(config.headers.get("Content-Type"), "application/json");
        assert.deepEqual(JSON.parse(config.data), product);
        return reply(config, { id: 7, ...product }, method === "POST" ? 201 : 200);
      },
    });
    assert.equal(saved.id, 7);
  }
});

test("DELETE accepts an empty 204 response", async () => {
  assert.equal(await api("/7", {
    method: "DELETE",
    adapter: async (config) => {
      assert.equal(config.method, "delete");
      assert.equal(config.url, "/7");
      return reply(config, "", 204);
    },
  }), null);
});

test("validation errors keep the server message and field details", async () => {
  await assert.rejects(api("", {
    adapter: async (config) => {
      const response = reply(config, {
        message: "Проверьте поля товара",
        fields: [{ field: "quantity", message: "Количество не может быть отрицательным" }],
      }, 400);
      throw new AxiosError("Bad request", "ERR_BAD_REQUEST", config, {}, response);
    },
  }), /Проверьте поля товара: quantity — Количество не может быть отрицательным/);
});

test("404 keeps the product-not-found message", async () => {
  await assert.rejects(api("/999", {
    adapter: async (config) => {
      throw new AxiosError("Not found", "ERR_BAD_REQUEST", config, {},
        reply(config, { message: "Товар не найден" }, 404));
    },
  }), /Товар не найден/);
});

test("non-JSON server errors show a readable fallback", async () => {
  await assert.rejects(api("", {
    adapter: async (config) => {
      throw new AxiosError("Server error", "ERR_BAD_RESPONSE", config, {},
        reply(config, "<html>Internal server error</html>", 500));
    },
  }), /Не удалось выполнить запрос/);
});

test("network errors explain that the local server must be running", async () => {
  await assert.rejects(api("", {
    adapter: async (config) => { throw new AxiosError("Network Error", "ERR_NETWORK", config); },
  }), /Проверьте, запущен ли main.py/);
});

test("timeouts have a separate message", async () => {
  await assert.rejects(api("", {
    adapter: async (config) => { throw new AxiosError("timeout", "ECONNABORTED", config); },
  }), /Сервер не ответил вовремя/);
});

test("unrelated programming errors are not disguised as network failures", async () => {
  const failure = new TypeError("Example programming error");
  await assert.rejects(api("", { adapter: async () => { throw failure; } }),
    (error) => error === failure);
});
