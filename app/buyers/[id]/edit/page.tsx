"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function EditBuyer() {
  const { id } = useParams();
  const router = useRouter();
  const [buyer, setBuyer] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/buyers/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setBuyer(data);
        setLoading(false);
      });
  }, [id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await fetch(`/api/buyers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buyer),
    });
    router.push(`/buyers/${id}`);
  }

  if (loading) return <p>Loading...</p>;
  if (!buyer) return <p>Buyer not found</p>;

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Edit Buyer</h1>

      <input
        type="text"
        value={buyer.fullName}
        onChange={(e) => setBuyer({ ...buyer, fullName: e.target.value })}
        className="border p-2 w-full"
        placeholder="Full Name"
      />
      <input
        type="email"
        value={buyer.email}
        onChange={(e) => setBuyer({ ...buyer, email: e.target.value })}
        className="border p-2 w-full"
        placeholder="Email"
      />
      <input
        type="text"
        value={buyer.phone}
        onChange={(e) => setBuyer({ ...buyer, phone: e.target.value })}
        className="border p-2 w-full"
        placeholder="Phone"
      />

      <button
        type="submit"
        className="px-4 py-2 bg-green-600 text-white rounded"
      >
        Save Changes
      </button>
    </form>
  );
}
