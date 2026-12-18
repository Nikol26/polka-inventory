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
function AngelWings({ className = "" }) {
  const wing =
    "M54 33C40 12 20 9 5 17c4 7 9 12 19 14-10-2-14-1-16 3 6 6 14 10 23 10-8 0-11 3-11 7 16 7 27-1 34-18Z";
  return (
    <svg
      className={className}
      viewBox="0 0 120 62"
      fill="none"
      aria-hidden="true"
    >
      <ellipse
        cx="60"
        cy="8"
        rx="13"
        ry="4"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <g
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={wing} fill="currentColor" fillOpacity=".1" />
        <path
          d={wing}
          transform="translate(120 0) scale(-1 1)"
          fill="currentColor"
          fillOpacity=".1"
        />
        <path d="M13 20c14 2 27 9 37 15M14 35c14 0 25 3 34 3M107 20C93 22 80 29 70 35M106 35c-14 0-25 3-34 3" />
      </g>
    </svg>
  );
}
function Shell() {
  return (
    <>
      <aside>
        <Link className="brand" to="/">
          <AngelWings className="brand-angel" />
          <span>
            blonde club<small>ANGEL EDITION</small>
          </span>
        </Link>
        <nav>
          <Link to="/">✧ &nbsp; Бьюти-каталог</Link>
          <Link to="/products/new">＋ &nbsp; Добавить товар</Link>
        </nav>
        <div className="aside-bottom">
          Нежность в каждой мелочи.
          <br />
          Проект Николь и Дарьи
        </div>
      </aside>
      <main>
        <header>
          <span>BLONDE CLUB / angel edition</span>
          <span className="avatar" title="Николь Корбут и Дарья Иванова">
            НК · ДИ
          </span>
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
function BeautyIcon({ name = "" }) {
  if (/бант|резинк|заколк|крабик|ободок/i.test(name))
    return (
      <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <path
          d="M18 18C7 3 2 11 8 25l10-3m4-4C33 3 38 11 32 25l-10-3M18 21l-6 13 8-4 8 4-6-13"
          fill="currentColor"
          opacity=".17"
        />
        <path
          d="M18 18C7 3 2 11 8 25l10-3m4-4C33 3 38 11 32 25l-10-3M18 21l-6 13 8-4 8 4-6-13"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <rect x="17" y="16" width="6" height="8" rx="2" fill="currentColor" />
      </svg>
    );
  if (/маска|скраб|крем/i.test(name))
    return (
      <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <rect
          x="6"
          y="14"
          width="28"
          height="19"
          rx="5"
          fill="currentColor"
          opacity=".14"
        />
        <path
          d="M6 17h28v12a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4zM7 10h26v7H7z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="m20 21 1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="currentColor" />
      </svg>
    );
  if (
    /кружка|ежедневник|стикер|набор|косметичка|зеркальце|наволочк|полотенце/i.test(
      name,
    )
  )
    return (
      <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <path d="M8 15h24v19H8z" fill="currentColor" opacity=".14" />
        <path
          d="M8 15h24v19H8zM6 10h28v7H6zM20 10v24M20 10c-12 0-11-9-5-7 3 1 5 7 5 7Zm0 0c12 0 11-9 5-7-3 1-5 7-5 7Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  return (
    <svg viewBox="0 0 32 40" fill="none" aria-hidden="true">
      <path
        d="M11 3h10v7H11zM8 13h16v23H8z"
        fill="currentColor"
        opacity=".15"
      />
      <path
        d="M11 3h10v7H11zM11 10l-3 3v23h16V13l-3-3M8 23h16"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="m16 16 .8 2.2L19 19l-2.2.8L16 22l-.8-2.2L13 19l2.2-.8z"
        fill="currentColor"
      />
    </svg>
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
      <div className="beauty-hero">
        <div className="hero-copy">
          <span className="angel-label">the angel collection</span>
          <p className="eyebrow">ANGEL CARE COLLECTION</p>
          <h1>
            На светлой
            <br />
            стороне красоты<span>✧</span>
          </h1>
          <p>
            Ангельски нежный уход и маленькие земные радости — на твоей
            бьюти-полке.
          </p>
          <div className="hero-tags">
            <span>Нежность</span>
            <span>Лёгкость</span>
            <span>Сияние</span>
          </div>
        </div>
        <div className="beauty-still-life" aria-hidden="true">
          <AngelWings className="hero-wings" />
          <span className="angel-cloud cloud-left" />
          <span className="angel-cloud cloud-right" />
          <span className="sparkle one">✦</span>
          <span className="sparkle two">✧</span>
          <div className="beauty-bottle tiffany">
            <i />
            <b>BC</b>
            <span>
              BLONDE
              <br />
              SHAMPOO
            </span>
            <small>250 ml</small>
          </div>
          <div className="beauty-bottle cream">
            <i />
            <b>BC</b>
            <span>
              SILK
              <br />
              CONDITIONER
            </span>
            <small>200 ml</small>
          </div>
          <div className="beauty-jar">
            <b>BC</b>
            <span>SOFT MASK</span>
          </div>
        </div>
      </div>
      <div className="title">
        <div>
          <p className="eyebrow">ТВОЯ BEAUTY-ПОЛКА</p>
          <h2 className="catalog-heading">Каталог ухода</h2>
          <p className="muted">
            Для красивых волос, хорошего настроения и больших планов.
          </p>
        </div>
        <Link className="primary" to="/products/new">
          ＋ Добавить товар
        </Link>
      </div>
      <div className="stats">
        <article>
          <span>Товаров в каталоге</span>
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
            <div className="empty-icon">✧</div>
            <h2>
              {items.length ? "Ничего не найдено" : "На полках пока пусто"}
            </h2>
            <p>
              {items.length
                ? "Измените поиск или фильтр."
                : "Добавьте первый шампунь, маску или аксессуар для волос."}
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
                      <span className="product-icon">
                        <BeautyIcon name={p.name} />
                      </span>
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
        <footer>BLONDE CLUB · У каждой баночки своё место</footer>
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
      <p className="eyebrow">BLONDE CLUB · КАТАЛОГ УХОДА</p>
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
                  placeholder="Например, фиолетовый шампунь"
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
          <AngelWings className="hint-wings" />
          <h2>
            Пополнение
            <br />
            ангельской полки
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
