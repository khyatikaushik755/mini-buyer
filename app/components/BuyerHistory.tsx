"use client";
import { useEffect, useState } from "react";

type HistoryEntry = {
  id: string;
  changedBy: string;
  changedAt: string;
  diff: Record<string, any>;
};

export default function BuyerHistory({ buyerId }: { buyerId: string }) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchHistory() {
      try {
        const res = await fetch(`/api/buyers/${buyerId}/history`);
        const data = await res.json();
        if (data.success) setHistory(data.history);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchHistory();
  }, [buyerId]);

  if (loading) return <p>Loading history...</p>;
  if (!history.length) return <p>No history found.</p>;

  return (
    <table className="table-auto border-collapse border border-gray-300 mt-2 w-full">
      <thead>
        <tr>
          <th className="border px-2 py-1">Changed At</th>
          <th className="border px-2 py-1">Changed By</th>
          <th className="border px-2 py-1">Changes</th>
        </tr>
      </thead>
      <tbody>
        {history.map((entry) => (
          <tr key={entry.id}>
            <td className="border px-2 py-1">
              {new Date(entry.changedAt).toLocaleString()}
            </td>
            <td className="border px-2 py-1">{entry.changedBy}</td>
            <td className="border px-2 py-1">
              {Object.entries(entry.diff).map(([key, value]) => (
                <div key={key}>
                  <strong>{key}:</strong> {JSON.stringify(value)}
                </div>
              ))}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
