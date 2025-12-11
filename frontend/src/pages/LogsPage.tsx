import React, { useEffect, useState } from "react";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000";

type Report = {
  id: number;
  name: string;
  description?: string | null;
};

type TelegramUser = {
  id: number;
  username: string;
  telegramId: string | null;
};

type DeliveryLog = {
  id: number;
  sentAt: string;
  status: string;
  error: string | null;
  report: { id: number; name: string } | null;
  user: { id: number; username: string; telegramId: string | null } | null;
  schedule:
    | { id: number; hour: number; minute: number; frequency: string }
    | null;
};

const LogsPage: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [users, setUsers] = useState<TelegramUser[]>([]);
  const [logs, setLogs] = useState<DeliveryLog[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [filterReportId, setFilterReportId] = useState<string>("");
  const [filterUserId, setFilterUserId] = useState<string>("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const qs = new URLSearchParams();
        qs.set("limit", "50");
        if (filterReportId) qs.set("reportId", filterReportId);
        if (filterUserId) qs.set("userId", filterUserId);

        const [reportsRes, usersRes, logsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/reports`),
          fetch(`${API_BASE_URL}/api/users/telegram`),
          fetch(`${API_BASE_URL}/api/logs/delivery?${qs.toString()}`),
        ]);

        if (!reportsRes.ok || !usersRes.ok || !logsRes.ok) {
          throw new Error("Ошибка загрузки данных");
        }

        const [reportsData, usersData, logsData] = await Promise.all([
          reportsRes.json(),
          usersRes.json(),
          logsRes.json(),
        ]);

        setReports(reportsData);
        setUsers(usersData);
        setLogs(logsData);
      } catch (e) {
        if (e instanceof Error) {
        setError(e.message);
      } else {
        setError("Неизвестная ошибка");
      }
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [filterReportId, filterUserId]);

  const formatDateTime = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleString();
    } catch {
      return iso;
    }
  };

  const statusColor = (status: string) => {
    if (status === "SUCCESS") return "#16a34a";
    if (status === "ERROR") return "#dc2626";
    return "#4b5563";
  };

  return (
    <div style={{ padding: "24px" }}>
      <h1 style={{ fontSize: "24px", marginBottom: "16px" }}>
        Логи отправки отчётов
      </h1>

      {error && (
        <div
          style={{
            background: "#ffe5e5",
            color: "#a10000",
            padding: "8px 12px",
            marginBottom: "16px",
            borderRadius: "4px",
          }}
        >
          {error}
        </div>
      )}

      {/* Фильтры */}
      <div
        style={{
          display: "flex",
          gap: "16px",
          marginBottom: "16px",
          alignItems: "flex-end",
        }}
      >
        <label style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ marginBottom: 4 }}>Отчёт:</span>
          <select
            value={filterReportId}
            onChange={(e) => setFilterReportId(e.target.value)}
            style={{ padding: "6px 8px", minWidth: "200px" }}
          >
            <option value="">Все</option>
            {reports.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </label>

        <label style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ marginBottom: 4 }}>Пользователь:</span>
          <select
            value={filterUserId}
            onChange={(e) => setFilterUserId(e.target.value)}
            style={{ padding: "6px 8px", minWidth: "200px" }}
          >
            <option value="">Все</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.username} {u.telegramId ? `(${u.telegramId})` : ""}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading ? (
        <p>Загрузка...</p>
      ) : logs.length === 0 ? (
        <p>Логов пока нет.</p>
      ) : (
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "14px",
          }}
        >
          <thead>
            <tr>
              <th style={{ borderBottom: "1px solid #ddd", padding: 8 }}>
                Время
              </th>
              <th style={{ borderBottom: "1px solid #ddd", padding: 8 }}>
                Отчёт
              </th>
              <th style={{ borderBottom: "1px solid #ddd", padding: 8 }}>
                Пользователь
              </th>
              <th style={{ borderBottom: "1px solid #ddd", padding: 8 }}>
                Статус
              </th>
              <th style={{ borderBottom: "1px solid #ddd", padding: 8 }}>
                Сообщение об ошибке
              </th>
              <th style={{ borderBottom: "1px solid #ddd", padding: 8 }}>
                Расписание
              </th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id}>
                <td
                  style={{
                    borderBottom: "1px solid #eee",
                    padding: 8,
                    whiteSpace: "nowrap",
                  }}
                >
                  {formatDateTime(log.sentAt)}
                </td>
                <td
                  style={{
                    borderBottom: "1px solid #eee",
                    padding: 8,
                  }}
                >
                  {log.report ? log.report.name : "—"}
                </td>
                <td
                  style={{
                    borderBottom: "1px solid #eee",
                    padding: 8,
                  }}
                >
                  {log.user
                    ? `${log.user.username}${
                        log.user.telegramId ? ` (${log.user.telegramId})` : ""
                      }`
                    : "—"}
                </td>
                <td
                  style={{
                    borderBottom: "1px solid #eee",
                    padding: 8,
                    color: statusColor(log.status),
                    fontWeight: 600,
                  }}
                >
                  {log.status}
                </td>
                <td
                  style={{
                    borderBottom: "1px solid #eee",
                    padding: 8,
                    maxWidth: "320px",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                  title={log.error ?? ""}
                >
                  {log.error ?? "—"}
                </td>
                <td
                  style={{
                    borderBottom: "1px solid #eee",
                    padding: 8,
                  }}
                >
                  {log.schedule
                    ? `#${log.schedule.id}, ${log.schedule.frequency} ${
                        log.schedule.hour
                      .toString()
                      .padStart(2, "0")}:${log.schedule.minute
                        .toString()
                        .padStart(2, "0")}`
                    : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default LogsPage;
