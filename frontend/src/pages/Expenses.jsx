import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import ExpenseForm from "../components/ExpenseForm";
import { CATEGORIES, formatMoney } from "../constants";

const emptyFilters = { category: "", start_date: "", end_date: "" };

export default function Expenses() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [editing, setEditing] = useState(null);
  const [formVersion, setFormVersion] = useState(0);

  const loadExpenses = useCallback(async () => {
    // Send only the filters that are filled in (an empty date would be rejected)
    const params = Object.fromEntries(
      Object.entries(filters).filter(([, value]) => value)
    );
    const res = await api.get("/expenses", { params });
    setExpenses(res.data);
  }, [filters]);

  useEffect(() => {
    api.get("/auth/me").then((res) => setUser(res.data));
  }, []);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  async function saveExpense(data) {
    if (editing) {
      await api.put(`/expenses/${editing.id}`, data);
    } else {
      await api.post("/expenses", data);
    }
    setEditing(null);
    setFormVersion((v) => v + 1);
    loadExpenses();
  }

  async function deleteExpense(id) {
    if (!window.confirm("Delete this expense?")) return;
    await api.delete(`/expenses/${id}`);
    loadExpenses();
  }

  function logout() {
    localStorage.removeItem("token");
    navigate("/login");
  }

  const total = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const inputClass = "rounded border border-gray-300 p-2";

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between rounded-lg bg-white p-4 shadow">
          <h1 className="text-xl font-bold text-indigo-600">Expense Tracker</h1>
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <span>{user?.email}</span>
            <button
              onClick={logout}
              className="rounded border border-gray-300 px-3 py-1 hover:bg-gray-100"
            >
              Log out
            </button>
          </div>
        </div>

        <div className="rounded-lg bg-white p-4 shadow">
          <h2 className="mb-3 font-semibold text-gray-800">
            {editing ? "Edit expense" : "Add expense"}
          </h2>
          <ExpenseForm
            key={`${editing?.id ?? "new"}-${formVersion}`}
            initial={editing}
            onSubmit={saveExpense}
            onCancel={editing ? () => setEditing(null) : null}
          />
        </div>

        <div className="flex flex-wrap items-end gap-3 rounded-lg bg-white p-4 shadow">
          <label className="text-sm text-gray-600">
            Category
            <select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              className={`${inputClass} mt-1 block`}
            >
              <option value="">All</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm text-gray-600">
            From
            <input
              type="date"
              value={filters.start_date}
              onChange={(e) => setFilters({ ...filters, start_date: e.target.value })}
              className={`${inputClass} mt-1 block`}
            />
          </label>
          <label className="text-sm text-gray-600">
            To
            <input
              type="date"
              value={filters.end_date}
              onChange={(e) => setFilters({ ...filters, end_date: e.target.value })}
              className={`${inputClass} mt-1 block`}
            />
          </label>
          <button
            onClick={() => setFilters(emptyFilters)}
            className="rounded border border-gray-300 px-3 py-2 text-sm hover:bg-gray-100"
          >
            Clear filters
          </button>
        </div>

        <div className="overflow-x-auto rounded-lg bg-white shadow">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-gray-50 text-gray-600">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Title</th>
                <th className="p-3">Category</th>
                <th className="p-3 text-right">Amount</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {expenses.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-gray-500">
                    No expenses found.
                  </td>
                </tr>
              )}
              {expenses.map((e) => (
                <tr key={e.id} className="border-b last:border-0">
                  <td className="p-3">{e.spent_on}</td>
                  <td className="p-3">
                    {e.title}
                    {e.notes && (
                      <span className="block text-xs text-gray-500">{e.notes}</span>
                    )}
                  </td>
                  <td className="p-3">{e.category}</td>
                  <td className="p-3 text-right">{formatMoney(e.amount)}</td>
                  <td className="space-x-3 p-3 text-right">
                    <button
                      onClick={() => setEditing(e)}
                      className="text-indigo-600 hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteExpense(e.id)}
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-gray-50 font-semibold">
                <td colSpan={3} className="p-3">
                  Total{filters.category || filters.start_date || filters.end_date ? " (filtered)" : ""}
                </td>
                <td className="p-3 text-right">{formatMoney(total)}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}