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

type Schedule = {
  id: number;
  hour: number;
  minute: number;
  frequency: string;
  isActive: boolean;
  report?: {
    id: number;
    name: string;
  } | null;
  reportName?: string | null;
  recipients: {
    id: number;
    username: string;
    telegramId: string | null;
  }[];
};

const SchedulesPage: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [users, setUsers] = useState<TelegramUser[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);

  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);


  const [reportId, setReportId] = useState<string>("");
  const [hour, setHour] = useState<string>("9");
  const [minute, setMinute] = useState<string>("0");
  const [frequency, setFrequency] = useState<string>("DAILY");
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);

  
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [reportsRes, usersRes, schedulesRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/reports`),
          fetch(`${API_BASE_URL}/api/users/telegram`),
          fetch(`${API_BASE_URL}/api/schedules`),
        ]);

        if (!reportsRes.ok || !usersRes.ok || !schedulesRes.ok) {
          throw new Error("Ошибка загрузки данных");
        }

        const [reportsData, usersData, schedulesData] = await Promise.all([
          reportsRes.json(),
          usersRes.json(),
          schedulesRes.json(),
        ]);

        setReports(reportsData);
        setUsers(usersData);
        setSchedules(schedulesData);

        if (reportsData.length > 0) {
          setReportId(String(reportsData[0].id));
        }
      } catch (e) {
        console.error("load schedules page error", e);
        if (e instanceof Error) {
          setError(e.message);
        } else {
          setError("Неизвестная ошибка");
        }
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  const toggleUser = (userId: number) => {
    setSelectedUserIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setError(null);

    try {
      if (!reportId) {
        throw new Error("Выберите отчёт");
      }
      const hourNum = Number(hour);
      const minuteNum = Number(minute);

      if (
        Number.isNaN(hourNum) ||
        Number.isNaN(minuteNum) ||
        hourNum < 0 ||
        hourNum > 23 ||
        minuteNum < 0 ||
        minuteNum > 59
      ) {
        throw new Error("Некорректное время");
      }

      if (!selectedUserIds.length) {
        throw new Error("Выберите хотя бы одного получателя");
      }

      const body = {
        reportId: Number(reportId),
        hour: hourNum,
        minute: minuteNum,
        frequency,
        recipientIds: selectedUserIds,
      };

      const res = await fetch(`${API_BASE_URL}/api/schedules`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(
          `Ошибка создания расписания: ${res.status} ${text || ""}`
        );
      }

      const created: Schedule = await res.json();
      setSchedules((prev) => [...prev, created]);

     
      setHour("9");
      setMinute("0");
      setFrequency("DAILY");
      setSelectedUserIds([]);
    } catch (e) {
      console.error("create schedule error", e);
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError("Неизвестная ошибка");
      }
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteSchedule = async (id: number) => {
    if (!window.confirm("Удалить расписание?")) return;

    setDeletingId(id);
    setError(null);

    try {
      const res = await fetch(`${API_BASE_URL}/api/schedules/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Ошибка удаления: ${res.status} ${text || ""}`);
      }

      setSchedules((prev) => prev.filter((s) => s.id !== id));
    } catch (e) {
      console.error("delete schedule error", e);
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError("Неизвестная ошибка");
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div style={{ padding: "24px", fontFamily: "system-ui, sans-serif" }}>
      <h2>Расписания рассылки (прототип)</h2>
      <p style={{ maxWidth: 640 }}>
        Здесь администратор настраивает, какие отчёты и в какое время будут
        автоматически отправляться менеджерам в Telegram.
      </p>

      {error && (
        <div
          style={{
            background: "#fee2e2",
            border: "1px solid #fca5a5",
            color: "#b91c1c",
            padding: "8px 12px",
            borderRadius: 8,
            marginBottom: 16,
          }}
        >
          Ошибка: {error}
        </div>
      )}

      <section
        style={{
          marginBottom: 32,
          padding: 16,
          borderRadius: 12,
          border: "1px solid #e5e7eb",
          background: "#fafafa",
        }}
      >
        <h3>Создать новое расписание</h3>

        {loading && <p>Загрузка справочников...</p>}

        {!loading && (
          <form
            onSubmit={handleCreateSchedule}
            style={{
              display: "grid",
              gap: 12,
              gridTemplateColumns: "1fr 1fr",
              alignItems: "flex-start",
              marginTop: 12,
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <label>
                Отчёт:
                <select
                  value={reportId}
                  onChange={(e) => setReportId(e.target.value)}
                  style={{ width: "100%", marginTop: 4 }}
                >
                  <option value="">— выберите отчёт —</option>
                  {reports.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Время отправки:
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    marginTop: 4,
                    alignItems: "center",
                  }}
                >
                  <input
                    type="number"
                    min={0}
                    max={23}
                    value={hour}
                    onChange={(e) => setHour(e.target.value)}
                    style={{ width: 80 }}
                  />
                  <span>:</span>
                  <input
                    type="number"
                    min={0}
                    max={59}
                    value={minute}
                    onChange={(e) => setMinute(e.target.value)}
                    style={{ width: 80 }}
                  />
                </div>
              </label>

              <label>
                Частота:
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  style={{ width: "100%", marginTop: 4 }}
                >
                  <option value="DAILY">Ежедневно</option>
                  <option value="WEEKLY">Еженедельно</option>
                  <option value="MONTHLY">Ежемесячно</option>
                </select>
              </label>
            </div>

            <div>
              <div style={{ marginBottom: 4 }}>Получатели (Telegram):</div>
              <div
                style={{
                  border: "1px solid #e5e7eb",
                  borderRadius: 8,
                  maxHeight: 160,
                  overflowY: "auto",
                  padding: 8,
                  background: "#fff",
                }}
              >
                {users.length === 0 && (
                  <div style={{ fontSize: 14, color: "#6b7280" }}>
                    Нет пользователей с привязанным Telegram.
                  </div>
                )}

                {users.map((u) => {
                  const checked = selectedUserIds.includes(u.id);
                  return (
                    <label
                      key={u.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "4px 0",
                        cursor: "pointer",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleUser(u.id)}
                      />
                      <span>
                        {u.username}{" "}
                        {u.telegramId && (
                          <span style={{ color: "#6b7280", fontSize: 12 }}>
                            ({u.telegramId})
                          </span>
                        )}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div style={{ gridColumn: "1 / -1", marginTop: 8 }}>
              <button type="submit" disabled={formLoading || loading}>
                {formLoading ? "Создание..." : "Создать расписание"}
              </button>
            </div>
          </form>
        )}
      </section>

      <section>
        <h3>Существующие расписания</h3>
        {loading && <p>Загрузка...</p>}

        {!loading && schedules.length === 0 && (
          <p>Пока расписаний нет. Создайте первое сверху.</p>
        )}

        {!loading && schedules.length > 0 && (
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginTop: 12,
              fontSize: 14,
            }}
          >
            <thead>
              <tr>
                <th style={{ textAlign: "left", padding: 8 }}>ID</th>
                <th style={{ textAlign: "left", padding: 8 }}>Отчёт</th>
                <th style={{ textAlign: "left", padding: 8 }}>Время</th>
                <th style={{ textAlign: "left", padding: 8 }}>Частота</th>
                <th style={{ textAlign: "left", padding: 8 }}>Получатели</th>
                <th style={{ textAlign: "left", padding: 8 }}>Действия</th>
              </tr>
            </thead>
            <tbody>
              {schedules.map((s) => (
                <tr key={s.id}>
                  <td style={{ padding: 8 }}>{s.id}</td>
                  <td style={{ padding: 8 }}>
                    {s.report?.name ?? s.reportName ?? "—"}
                  </td>
                  <td style={{ padding: 8 }}>
                    {String(s.hour).padStart(2, "0")}:
                    {String(s.minute).padStart(2, "0")}
                  </td>
                  <td style={{ padding: 8 }}>{s.frequency}</td>
                  <td style={{ padding: 8 }}>
                    {s.recipients.map((r) => r.username).join(", ")}
                  </td>
                  <td style={{ padding: 8 }}>
                    <button
                      onClick={() => handleDeleteSchedule(s.id)}
                      disabled={deletingId === s.id}
                    >
                      {deletingId === s.id ? "Удаление..." : "Удалить"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
};

export default SchedulesPage;
