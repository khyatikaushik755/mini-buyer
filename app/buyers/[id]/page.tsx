"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function BuyerDetails() {
  const { id } = useParams();
  const router = useRouter();
  const [buyer, setBuyer] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    async function fetchBuyer() {
      const buyerRes = await fetch(`/api/buyers/${id}`);
      const buyerData = await buyerRes.json();
      setBuyer(buyerData);

      const historyRes = await fetch(`/api/buyers/${id}/history`);
      const historyData = await historyRes.json();
      setHistory(historyData.history || []);

      setLoading(false);
    }

    fetchBuyer();
  }, [id]);

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this buyer?")) return;

    await fetch(`/api/buyers/${id}`, { method: "DELETE" });
    router.push("/buyers");
  }

  if (loading) return <p>Loading buyer...</p>;
  if (!buyer) return <p>Buyer not found</p>;

  return (
    <div className="p-6 space-y-6">
      {/* Buyer Info */}
      <div>
        <h1 className="text-2xl font-bold">{buyer.fullName}</h1>
        <p>Email: {buyer.email}</p>
        <p>Phone: {buyer.phone}</p>
        <p>City: {buyer.city}</p>
        <p>Property Type: {buyer.propertyType}</p>
        <p>Status: {buyer.status}</p>
        <p>Timeline: {buyer.timeline}</p>
        <p>Budget: {buyer.budgetMin} - {buyer.budgetMax}</p>
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-4">
        <button
          className="px-4 py-2 bg-blue-600 text-white rounded"
          onClick={() => router.push(`/buyers/${id}/edit`)}
        >
          Edit
        </button>

        <button
          className="px-4 py-2 bg-red-600 text-white rounded"
          onClick={handleDelete}
        >
          Delete
        </button>
      </div>

      {/* Buyer History */}
      <div>
        <h2 className="text-xl font-semibold mt-6">History</h2>
        {history.length === 0 ? (
          <p>No history yet.</p>
        ) : (
          <ul className="space-y-2">
            {history.map((h: any, idx: number) => (
              <li key={idx} className="border p-2 rounded">
                <p>
                  <span className="font-semibold">{h.changedBy}</span> updated on{" "}
                  {new Date(h.changedAt).toLocaleString()}
                </p>
                <pre className="bg-gray-100 p-2 rounded text-sm">
                  {JSON.stringify(h.diff, null, 2)}
                </pre>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
