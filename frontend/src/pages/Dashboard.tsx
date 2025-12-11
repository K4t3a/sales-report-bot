import { useState } from "react";
import SalesRevenueChart from "../components/SalesRevenueChart";

type Summary = {
  totalRevenue: number;
  totalOrders: number;
  totalQuantity: number;
  averageCheck: number;
};

interface ReportResponse {
  period: {
    from: string;
    to: string;
  };
  summary: Summary;
  csv: string;
}

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000";

const Dashboard: React.FC = () => {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [csv, setCsv] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_BASE_URL}/api/reports/daily-sales`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ period: "today" }),
      });

      if (!res.ok) {
        throw new Error(`Ошибка запроса: ${res.status}`);
      }

      const json = (await res.json()) as ReportResponse;
      setSummary(json.summary);
      setCsv(json.csv);
    } catch (e: unknown) {
      console.error("daily-sales error", e);
      if (e instanceof Error) {
        setError(e.message || "Не удалось сформировать отчёт");
      } else {
        setError("Не удалось сформировать отчёт");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!csv) return;

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "sales-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ padding: 40, fontFamily: "system-ui, sans-serif" }}>
      <h2>Админ-панель (прототип)</h2>
      <p>
        Демо: генерация отчёта по продажам за сегодня и обзор выручки за
        последние дни.
      </p>

      {/* Верхний блок: график + краткая сводка */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr)",
          gap: 16,
          marginTop: 24,
          marginBottom: 24,
        }}
      >
        {/* График выручки */}
        <SalesRevenueChart days={7} />

        {/* Краткие показатели последнего отчёта */}
        <div
          style={{
            border: "1px solid #e5e7eb",
            borderRadius: 12,
            padding: 16,
            background: "#fff",
          }}
        >
          <div style={{ fontWeight: 600, marginBottom: 8 }}>
            Ключевые показатели
          </div>

          {summary ? (
            <ul
              style={{
                paddingLeft: 18,
                margin: 0,
                fontSize: 14,
              }}
            >
              <li>Выручка: {summary.totalRevenue.toFixed(2)} ₽</li>
              <li>Количество заказов: {summary.totalOrders}</li>
              <li>Количество единиц: {summary.totalQuantity}</li>
              <li>Средний чек: {summary.averageCheck.toFixed(2)} ₽</li>
            </ul>
          ) : (
            <p style={{ fontSize: 14, color: "#6b7280" }}>
              Отчёт ещё не сформирован. Сгенерируйте ежедневный отчёт ниже или
              запросите его через Telegram-бота.
            </p>
          )}
        </div>
      </div>

      {/* Нижний блок: ручной запуск отчёта + скачивание CSV */}
      <div style={{ marginTop: 16 }}>
        <h3>Ручное формирование отчёта за сегодня</h3>

        <button
          onClick={handleGenerate}
          disabled={loading}
          style={{ marginTop: 8 }}
        >
          {loading ? "Генерация..." : "Сгенерировать отчёт"}
        </button>

        {error && (
          <p style={{ color: "red", marginTop: 10 }}>Ошибка: {error}</p>
        )}

        {csv && (
          <div style={{ marginTop: 10 }}>
            <button onClick={handleDownload}>Скачать CSV</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
