"use client";
import { useState } from "react";

type Buyer = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  propertyType: string;
  bhk: string;
  budgetMin: number;
  budgetMax: number;
  purpose: string;
  timeline: string;
  source: string;
  notes: string;
};

export default function BuyerActions({ buyer }: { buyer: Buyer }) {
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this buyer?")) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/buyers/${buyer.id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        alert("Buyer deleted!");
        window.location.href = "/buyers";
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdate() {
  const newName = prompt("Enter new name", buyer.fullName);
  if (!newName) return;

  setLoading(true);
  try {
    const res = await fetch(`/api/buyers/${buyer.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: newName }),
    });

    if (!res.ok) throw new Error("Network response not OK");

    const data = await res.json(); // will now always be valid JSON
    if (data.success) {
      alert("Buyer updated!");
      window.location.reload();
    } else {
      alert("Update failed: " + data.error);
    }
  } catch (err) {
    console.error(err);
    alert("An error occurred while updating the buyer.");
  } finally {
    setLoading(false);
  }
}


  return (
    <div className="mt-4 flex gap-2">
      <button
        onClick={handleUpdate}
        disabled={loading}
        className="bg-blue-500 text-white px-3 py-1 rounded"
      >
        Update
      </button>
      <button
        onClick={handleDelete}
        disabled={loading}
        className="bg-red-500 text-white px-3 py-1 rounded"
      >
        Delete
      </button>
    </div>
  );
}
