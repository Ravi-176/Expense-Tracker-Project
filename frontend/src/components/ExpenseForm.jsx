import { useState } from "react";
import { errorMessage } from "../api";
import { CATEGORIES } from "../constants";

const today = () => new Date().toLocaleDateString("en-CA");

export default function ExpenseForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    title: initial?.title ?? "",
    amount: initial?.amount ?? "",
    category: initial?.category ?? CATEGORIES[0],
    spent_on: initial?.spent_on ?? today(),
    notes: initial?.notes ?? "",
  });
  const [error, setError] = useState("");

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await onSubmit({ ...form, notes: form.notes || null });
    } catch (err) {
      setError(errorMessage(err, "Could not save the expense"));
    }
  }

  const inputClass = "w-full rounded border border-gray-300 p-2";

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error && (
        <p className="rounded bg-red-50 p-2 text-sm text-red-600">{error}</p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          name="title"
          required
          maxLength={120}
          placeholder="Title (e.g. Lunch)"
          value={form.title}
          onChange={handleChange}
          className={inputClass}
        />
        <input
          name="amount"
          type="number"
          required
          min="0.01"
          step="0.01"
          placeholder="Amount"
          value={form.amount}
          onChange={handleChange}
          className={inputClass}
        />
        <select
          name="category"
          value={form.category}
          onChange={handleChange}
          className={inputClass}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          name="spent_on"
          type="date"
          required
          value={form.spent_on}
          onChange={handleChange}
          className={inputClass}
        />
      </div>
      <input
        name="notes"
        maxLength={500}
        placeholder="Notes (optional)"
        value={form.notes}
        onChange={handleChange}
        className={inputClass}
      />
      <div className="flex gap-2">
        <button
          type="submit"
          className="rounded bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
        >
          {initial ? "Save changes" : "Add expense"}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-gray-300 px-4 py-2 hover:bg-gray-100"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}