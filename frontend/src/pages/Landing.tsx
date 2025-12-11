import React from "react";
import { Link } from "react-router-dom";

const Landing: React.FC = () => {
  const container: React.CSSProperties = {
    maxWidth: 960,
    margin: "0 auto",
    padding: "32px 16px 48px",
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  };

  const section: React.CSSProperties = {
    marginBottom: 40,
  };

  const h1: React.CSSProperties = {
    fontSize: 32,
    fontWeight: 700,
    marginBottom: 12,
  };

  const h2: React.CSSProperties = {
    fontSize: 22,
    fontWeight: 600,
    marginBottom: 8,
  };

  const muted: React.CSSProperties = {
    color: "#4b5563",
    lineHeight: 1.5,
  };

  const badge: React.CSSProperties = {
    display: "inline-block",
    padding: "4px 10px",
    borderRadius: 999,
    background: "#eff6ff",
    color: "#1d4ed8",
    fontSize: 12,
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: 0.04,
    marginBottom: 12,
  };

  const heroRow: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1.5fr) minmax(0, 1.2fr)",
    gap: 32,
    alignItems: "center",
  };

  const heroCard: React.CSSProperties = {
    borderRadius: 16,
    border: "1px solid #e5e7eb",
    padding: 16,
    background:
      "radial-gradient(circle at top left, #dbeafe 0, transparent 50%), white",
    boxShadow: "0 10px 30px rgba(15,23,42,0.07)",
    fontSize: 13,
  };

  const pill: React.CSSProperties = {
    display: "inline-block",
    padding: "4px 8px",
    borderRadius: 999,
    background: "#111827",
    color: "white",
    fontSize: 11,
    marginRight: 6,
    marginBottom: 4,
  };

  const buttonRow: React.CSSProperties = {
    display: "flex",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 20,
  };

  const primaryBtn: React.CSSProperties = {
    padding: "10px 18px",
    borderRadius: 999,
    border: "none",
    background: "#2563eb",
    color: "white",
    fontWeight: 600,
    fontSize: 14,
    cursor: "pointer",
    textDecoration: "none",
  };

  const secondaryBtn: React.CSSProperties = {
    padding: "10px 18px",
    borderRadius: 999,
    border: "1px solid #d1d5db",
    background: "white",
    color: "#111827",
    fontWeight: 500,
    fontSize: 14,
    cursor: "pointer",
    textDecoration: "none",
  };

  const list: React.CSSProperties = {
    paddingLeft: 20,
    color: "#374151",
    lineHeight: 1.5,
  };

  return (
    <div style={container}>
      {/* HERO */}
      <section style={{ ...section, marginBottom: 48 }}>
        <div style={heroRow}>
          <div>
            <div style={badge}>Дипломный прототип · Telegram-бот</div>
            <h1 style={h1}>Сервис ежедневных отчётов по продажам в Telegram</h1>
            <p style={muted}>
              Руководитель получает готовую сводку по выручке и заказам прямо в
              Telegram — по запросу или по расписанию. Без ручных Excel,
              пересчётов и постоянных просьб «пришлите отчёт».
            </p>

            <div style={buttonRow}>
              <Link to="/admin" style={primaryBtn}>
                Открыть админ-панель
              </Link>
              <Link to="/login" style={secondaryBtn}>
                Войти как администратор
              </Link>
              {/* поменяй username бота на свой */}
              <a
                href="https://t.me/sales_r3port_bot"
                target="_blank"
                rel="noreferrer"
                style={secondaryBtn}
              >
                Написать боту
              </a>
            </div>
          </div>

          <div style={heroCard}>
            <div style={{ fontWeight: 600, marginBottom: 8 }}>
              Пример утреннего отчёта
            </div>
            <div
              style={{
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas",
                fontSize: 12,
                background: "#020617",
                color: "#e5e7eb",
                borderRadius: 12,
                padding: 12,
              }}
            >
              <div style={{ marginBottom: 8 }}>
                <span style={pill}>09:00</span>
                <span style={pill}>Ежедневный отчёт</span>
              </div>
              <div>Отчёт по продажам за вчера:</div>
              <br />
              <div>• Выручка: 191 000 ₽</div>
              <div>• Количество заказов: 5</div>
              <div>• Количество единиц: 12</div>
              <div>• Средний чек: 38 200 ₽</div>
              <br />
              <div>Файл: sales-report-2025-12-03.csv</div>
            </div>

            <div style={{ marginTop: 10, color: "#6b7280", fontSize: 12 }}>
              Отчёт приходит руководителю автоматически: данные берутся из
              базы продаж, агрегируются на сервере и доставляются через
              Telegram-бота.
            </div>
          </div>
        </div>
      </section>

      {/* ПРОБЛЕМА */}
      <section style={section}>
        <h2 style={h2}>Проблема</h2>
        <p style={muted}>
          В небольшой торговой компании учёт продаж ведётся, но оперативных
          отчётов по выручке нет. Руководитель:
        </p>
        <ul style={list}>
          <li>регулярно просит отчёт у менеджеров или бухгалтера;</li>
          <li>получает разные Excel-файлы и скриншоты из 1С/CRM;</li>
          <li>не может быстро посмотреть динамику с телефона;</li>
          <li>
            рискует получить отчёт с ошибками из-за ручного копирования и
            пересчёта.
          </li>
        </ul>
      </section>

      {/* РЕШЕНИЕ */}
      <section style={section}>
        <h2 style={h2}>Решение</h2>
        <p style={muted}>
          Разработан прототип сервиса, который объединяет веб-панель и
          Telegram-бота:
        </p>
        <ul style={list}>
          <li>бот по команде формирует отчёт по продажам за день/неделю;</li>
          <li>администратор настраивает расписание рассылок в веб-интерфейсе;</li>
          <li>руководитель получает отчёты в привычном мессенджере;</li>
          <li>история отправок сохраняется в логах для контроля.</li>
        </ul>
      </section>

      {/* КАК ЭТО РАБОТАЕТ */}
      <section style={section}>
        <h2 style={h2}>Как это работает</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 16,
            marginTop: 12,
          }}
        >
          <div
            style={{
              borderRadius: 12,
              border: "1px solid #e5e7eb",
              padding: 12,
              background: "#f9fafb",
            }}
          >
            <div style={{ fontWeight: 600, marginBottom: 4 }}>1. Данные</div>
            <div style={muted}>
              Продажи заносятся в базу (SQLite в прототипе): дата, товар,
              количество, цена, сумма.
            </div>
          </div>
          <div
            style={{
              borderRadius: 12,
              border: "1px solid #e5e7eb",
              padding: 12,
              background: "#f9fafb",
            }}
          >
            <div style={{ fontWeight: 600, marginBottom: 4 }}>
              2. Сервер и отчёт
            </div>
            <div style={muted}>
              Backend на Node.js / Express / Prisma рассчитывает выручку,
              количество заказов и формирует CSV-файл с детализацией.
            </div>
          </div>
          <div
            style={{
              borderRadius: 12,
              border: "1px solid #e5e7eb",
              padding: 12,
              background: "#f9fafb",
            }}
          >
            <div style={{ fontWeight: 600, marginBottom: 4 }}>
              3. Админ-панель
            </div>
            <div style={muted}>
              Через веб-интерфейс (React) администратор создаёт расписания:
              «ежедневно в 09:00 отправить отчёт директору».
            </div>
          </div>
          <div
            style={{
              borderRadius: 12,
              border: "1px solid #e5e7eb",
              padding: 12,
              background: "#f9fafb",
            }}
          >
            <div style={{ fontWeight: 600, marginBottom: 4 }}>
              4. Telegram-бот
            </div>
            <div style={muted}>
              Бот опрашивает сервер, получает готовый отчёт и отправляет его
              выбранным пользователям: текстовую сводку и CSV-файл.
            </div>
          </div>
        </div>
      </section>

      {/* СЦЕНАРИЙ ИСПОЛЬЗОВАНИЯ */}
      <section style={section}>
        <h2 style={h2}>Сценарий использования</h2>
        <p style={muted}>
          Основной сценарий ориентирован на руководителя небольшой торговой
          компании:
        </p>
        <ul style={list}>
          <li>
            Администратор один раз настраивает расписание: «ежедневный отчёт по
            продажам в 09:00».
          </li>
          <li>
            Каждое утро руководитель получает сообщение от бота с ключевыми
            показателями и файлом выгрузки.
          </li>
          <li>
            При необходимости он может вручную запросить актуальный отчёт
            командой <code>/today</code>, находясь в дороге или на встрече.
          </li>
          <li>
            В админ-панели видно, когда и кому отчёты были отправлены, что
            позволяет контролировать работу сервиса.
          </li>
        </ul>
      </section>

      {/* ТЕХНОЛОГИИ */}
      <section style={section}>
        <h2 style={h2}>Технологии прототипа</h2>
        <p style={muted}>
          Проект реализован как учебный прототип в рамках выпускной
          квалификационной работы:
        </p>
        <ul style={list}>
          <li>Backend: Node.js, Express, Prisma ORM, SQLite;</li>
          <li>Frontend: React, TypeScript, Vite;</li>
          <li>Интеграция: Telegram Bot API для доставки отчётов;</li>
          <li>Авторизация и простая админ-панель для настройки расписаний;</li>
          <li>Логи отправок в базе данных для демонстрации работы сервиса.</li>
        </ul>
      </section>
    </div>
  );
};

export default Landing;
