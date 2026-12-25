import { useEffect, useState } from "react";
import api from "./api";

export default function App() {
  const [status, setStatus] = useState("checking...");

  useEffect(() => {
    api
      .get("/health")
      .then((res) => setStatus(`${res.data.status}, database ${res.data.database}`))
      .catch(() => setStatus("cannot reach the API"));
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="rounded-lg bg-white p-8 shadow">
        <h1 className="text-2xl font-bold text-indigo-600">Expense Tracker</h1>
        <p className="mt-2 text-gray-600">API status: {status}</p>
      </div>
    </div>
  );
}