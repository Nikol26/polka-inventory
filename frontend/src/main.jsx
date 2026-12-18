import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";
import "./style.css";

const rub = (value) =>
  new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB" }).format(
    value,
  );
async function api(path = "", options = {}) {
  const response = await fetch("/api/products" + path, {
    ...options,
    headers: { "Content-Type": "application/json" },
  });
  const result = response.status === 204 ? null : await response.json();
  if (!response.ok)
    throw new Error(
      result.message +
        (result.fields
          ? ": " +
            result.fields.map((f) => f.field + " — " + f.message).join("; ")
          : ""),
    );
  return result;
}
function Shell() {
  return (
    <>
      <aside>
        <Link className="brand" to="/">
          ▧{" "}
          <span>
            полка<small>ТОВАРЫ ПОД КОНТРОЛЕМ</small>
          </span>
        </Link>
        <nav>
          <Link to="/">▦ &nbsp; Товары</Link>
          <Link to="/products/new">＋ &nbsp; Добавить товар</Link>
        </nav>
        <div className="aside-bottom">
          Учебный проект
          <br />
          Технологии программирования
        </div>
      </aside>
      <main>
        <header>
          <span>Рабочее пространство / Склад</span>
          <span className="avatar" title="Николь Корбут и Дарья Иванова">НК · ДИ</span>
        </header>
        <Routes>
          <Route path="/" element={<List />} />
          <Route path="/products/new" element={<Form />} />
          <Route path="/products/:id/edit" element={<Form />} />
          <Route
            path="*"
            element={
              <section>
                <h1>Страница не найдена</h1>
                <Link to="/">Вернуться к товарам</Link>
              </section>
            }
          />
        </Routes>
      </main>
    </>
  );
}
function List() {
  const [items, setItems] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [search, setSearch] = useState(""),
    [filter, setFilter] = useState("all"),
    [pending, setPending] = useState(null),
    [busy, setBusy] = useState(false);
  async function load() {
    setLoading(true);
    setError("");
    try {
      setItems(await api());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);
  const shown = items.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) &&
      (filter === "all" ||
        (filter === "empty" ? p.quantity === 0 : p.quantity > 0)),
  );
  async function remove() {
    setBusy(true);
    try {
      await api("/" + pending.id, { method: "DELETE" });
      setItems(items.filter((p) => p.id !== pending.id));
      setPending(null);
    } catch (e) {
      setError(e.message);
      setPending(null);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section>
      <div className="title">
        <div>
          <p className="eyebrow">ВАШ СКЛАД</p>
          <h1>Товары</h1>
          <p className="muted">Всё, что есть на полках, — в одном месте.</p>
        </div>
        <Link className="primary" to="/products/new">
          ＋ Добавить товар
        </Link>
      </div>
      <div className="stats">
        <article>
          <span>Наименований</span>
          <strong>{items.length}</strong>
          <small>в каталоге</small>
        </article>
        <article>
          <span>Единиц на складе</span>
          <strong>{items.reduce((s, p) => s + p.quantity, 0)}</strong>
          <small>доступно сейчас</small>
        </article>
        <article>
          <span>Стоимость остатков</span>
          <strong>
            {rub(items.reduce((s, p) => s + Number(p.price) * p.quantity, 0))}
          </strong>
          <small>по текущим ценам</small>
        </article>
      </div>
      {error && (
        <div className="error" role="alert">
          {error} <button onClick={load}>Повторить</button>
        </div>
      )}
      <div className="card">
        <div className="toolbar">
          <input
            aria-label="Поиск товаров"
            placeholder="⌕ Поиск по названию"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            aria-label="Наличие"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">Все товары</option>
            <option value="stock">В наличии</option>
            <option value="empty">Нет в наличии</option>
          </select>
          <span className="muted">Найдено: {shown.length}</span>
        </div>
        {loading ? (
          <div className="empty">Загружаем товары…</div>
        ) : shown.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">▧</div>
            <h2>
              {items.length ? "Ничего не найдено" : "На полках пока пусто"}
            </h2>
            <p>
              {items.length
                ? "Измените поиск или фильтр."
                : "Добавьте первый товар — он сохранится в базе."}
            </p>
            {!items.length && (
              <Link to="/products/new" className="primary">
                Добавить товар
              </Link>
            )}
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Товар</th>
                  <th>Наличие</th>
                  <th>Остаток</th>
                  <th>Цена</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <span className="product-icon">▧</span>
                      <b>{p.name}</b>
                      <small className="product-id">
                        ID {String(p.id).padStart(4, "0")}
                      </small>
                    </td>
                    <td>
                      <span className={"badge " + (!p.quantity ? "out" : "")}>
                        {p.quantity ? "В наличии" : "Нет в наличии"}
                      </span>
                    </td>
                    <td>
                      {p.quantity} <span className="muted">шт.</span>
                    </td>
                    <td className="price">{rub(p.price)}</td>
                    <td>
                      <Link className="edit" to={"/products/" + p.id + "/edit"}>
                        Изменить
                      </Link>
                      <button className="delete" onClick={() => setPending(p)}>
                        Удалить
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <footer>Данные хранятся в SQL-базе на сервере</footer>
      </div>
      {pending && (
        <div className="overlay">
          <div
            className="dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
          >
            <h2 id="delete-title">Удалить товар?</h2>
            <p>
              «{pending.name}» будет удалён из каталога. Это действие нельзя
              отменить.
            </p>
            <div className="actions">
              <button disabled={busy} onClick={() => setPending(null)}>
                Отмена
              </button>
              <button className="danger" disabled={busy} onClick={remove}>
                {busy ? "Удаляем…" : "Удалить товар"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
function Form() {
  const { id } = useParams(),
    navigate = useNavigate(),
    [form, setForm] = useState({ name: "", quantity: "0", price: "" }),
    [loading, setLoading] = useState(!!id),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    setError("");
    setLoading(!!id);
    setForm({ name: "", quantity: "0", price: "" });
    if (id)
      api("/" + id)
        .then((p) => {
          if (active)
            setForm({
              name: p.name,
              quantity: String(p.quantity),
              price: p.price,
            });
        })
        .catch((e) => {
          if (active) setError(e.message);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    return () => {
      active = false;
    };
  }, [id]);
  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }
  async function save(e) {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("Укажите название товара");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api(id ? "/" + id : "", {
        method: id ? "PUT" : "POST",
        body: JSON.stringify({
          name: form.name,
          quantity: Number(form.quantity),
          price: form.price,
        }),
      });
      navigate("/");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section>
      <Link className="back" to="/">
        ← К списку товаров
      </Link>
      <p className="eyebrow">КАТАЛОГ</p>
      <h1>{id ? "Редактирование товара" : "Новый товар"}</h1>
      <p className="muted">Укажите название, цену и доступное количество.</p>
      <div className="form-layout">
        <form className="card form-card" onSubmit={save}>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {loading ? (
            <p>Загружаем товар…</p>
          ) : (
            <>
              <label>
                Название товара
                <input
                  name="name"
                  required
                  maxLength={120}
                  value={form.name}
                  onChange={change}
                  placeholder="Например, ежедневник А5"
                />
              </label>
              <div className="form-row">
                <label>
                  Цена, ₽
                  <input
                    name="price"
                    type="number"
                    required
                    min="0"
                    max="999999999.99"
                    step="0.01"
                    value={form.price}
                    onChange={change}
                    placeholder="0,00"
                  />
                </label>
                <label>
                  Количество, шт.
                  <input
                    name="quantity"
                    type="number"
                    required
                    min="0"
                    max="1000000000"
                    step="1"
                    value={form.quantity}
                    onChange={change}
                  />
                </label>
              </div>
              <div className="actions">
                <Link className="secondary" to="/">
                  Отмена
                </Link>
                <button className="primary" disabled={busy}>
                  {busy
                    ? "Сохраняем…"
                    : id
                      ? "Сохранить изменения"
                      : "Добавить товар"}
                </button>
              </div>
            </>
          )}
        </form>
        <article className="hint">
          <span>▧</span>
          <h2>
            Порядок начинается
            <br />с одной полки
          </h2>
          <p>
            Цена указывается за одну единицу товара. Остаток можно изменить в
            любое время.
          </p>
          <p>Нулевой остаток означает, что товара временно нет в наличии.</p>
        </article>
      </div>
    </section>
  );
}
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Shell />
  </BrowserRouter>,
);
