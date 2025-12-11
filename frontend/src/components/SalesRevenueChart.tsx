import React, { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type Point = {
  date: string;
  totalRevenue: number;
  totalOrders: number;
  totalQuantity: number;
};

type ApiResponse = {
  from: string;
  to: string;
  days: number;
  points: Point[];
};

const API_BASE =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000";

interface Props {
  days?: number;
}

const SalesRevenueChart: React.FC<Props> = ({ days = 7 }) => {
  const [data, setData] = useState<Point[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const resp = await fetch(
          `${API_BASE}/api/analytics/sales-by-day?days=${days}`
        );
        if (!resp.ok) {
          throw new Error(`Ошибка запроса: ${resp.status}`);
        }

        const json: ApiResponse = await resp.json();
        setData(json.points);
      } catch (e: unknown) {
        console.error("sales-by-day fetch error", e);
        if (e instanceof Error) {
          setError(e.message || "Не удалось загрузить данные");
        } else {
          setError("Не удалось загрузить данные");
        }
      } finally {
        setLoading(false);
      }
    };

    void fetchData();
  }, [days]);

  return (
    <div
      style={{
        border: "1px solid #e5e7eb",
        borderRadius: 12,
        padding: 16,
        background: "#fff",
      }}
    >
      <div
        style={{
          marginBottom: 8,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ fontWeight: 600 }}>
          Выручка по дням (последние {days} дн.)
        </div>
      </div>

      {loading && <div>Загрузка данных…</div>}
      {error && (
        <div style={{ color: "red", marginBottom: 8 }}>Ошибка: {error}</div>
      )}

      {!loading && !error && (
        <div style={{ width: "100%", height: 280 }}>
          <ResponsiveContainer>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 10 }}
                interval={data.length > 10 ? Math.round(data.length / 5) : 0}
              />
              <YAxis
                tickFormatter={(val: number) =>
                  val >= 1000 ? `${Math.round(val / 1000)}k` : `${val}`
                }
              />
              <Tooltip
                formatter={(value: number) => [`${value}`, "Выручка, ₽"]}
                labelFormatter={(label: string) => `Дата: ${label}`}
              />
              <Line
                type="monotone"
                dataKey="totalRevenue"
                dot={{ r: 3 }}
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default SalesRevenueChart;
