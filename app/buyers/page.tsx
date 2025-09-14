"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

type Buyer = {
  id: string;
  fullName: string;
  phone: string;
  city: string;
  propertyType: string;
  status: string;
};

type HistoryItem = {
  changedBy: string;
  changedAt: string;
  diff: Record<string, any>;
};

export default function BuyersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();

  // Filters & Pagination
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [city, setCity] = useState(searchParams.get("city") || "");
  const [propertyType, setPropertyType] = useState(searchParams.get("propertyType") || "");
  const [statusFilter, setStatusFilter] = useState(searchParams.get("status") || "");
  const [page, setPage] = useState(Number(searchParams.get("page") || "1"));

  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  // Modals
  const [editingBuyer, setEditingBuyer] = useState<Buyer | null>(null);
  const [historyBuyer, setHistoryBuyer] = useState<Buyer | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Auth redirect
  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  // Update URL whenever filters/search/page change
  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("q", search);
    if (city) params.set("city", city);
    if (propertyType) params.set("propertyType", propertyType);
    if (statusFilter) params.set("status", statusFilter);
    if (page) params.set("page", page.toString());

    router.replace(`/buyers?${params.toString()}`);
  }, [search, city, propertyType, statusFilter, page, router]);

  // Fetch buyers
  useEffect(() => {
   async function fetchBuyers() {
  setLoading(true);
  try {
    const query = new URLSearchParams({
      q: search,
      city,
      propertyType,
      status: statusFilter,
      page: page.toString(),
      pageSize: "5",
    });

    const res = await fetch(`/api/buyers?${query.toString()}`);

    // Check response status
    if (!res.ok) {
      console.error("Fetch buyers failed:", res.status, res.statusText);
      setBuyers([]);
      return;
    }

    // Parse JSON safely
    let data;
    try {
      data = await res.json();
    } catch (err) {
      console.error("Failed to parse JSON:", err);
      setBuyers([]);
      return;
    }

    if (data.success) {
      setBuyers(data.buyers);
      setTotalPages(data.pagination.totalPages);
    } else {
      console.error("Fetch buyers returned error:", data.error);
      setBuyers([]);
    }
  } catch (err) {
    console.error("Fetch buyers exception:", err);
    setBuyers([]);
  } finally {
    setLoading(false);
  }
}


    if (status === "authenticated") fetchBuyers();
  }, [search, city, propertyType, statusFilter, page, status]);

  // Delete buyer
  async function deleteBuyer(id: string) {
    if (!confirm("Are you sure you want to delete this buyer?")) return;
    try {
      const res = await fetch(`/api/buyers/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) setPage(1);
    } catch (err) {
      console.error(err);
    }
  }

  // Update buyer
  async function updateBuyer() {
    if (!editingBuyer) return;
    try {
      const res = await fetch(`/api/buyers/${editingBuyer.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingBuyer),
      });
      const data = await res.json();
      if (data.success) {
        alert("Buyer updated!");
        setEditingBuyer(null);
        setPage(1); // refresh list
      } else {
        alert("Update failed: " + data.error);
      }
    } catch (err) {
      console.error(err);
    }
  }

  // Fetch buyer history
  async function fetchHistory(buyerId: string) {
    try {
      const res = await fetch(`/api/buyers/${buyerId}/history`);
      const data = await res.json();
      if (data.success) setHistory(data.history);
    } catch (err) {
      console.error(err);
    }
  }

  if (status === "loading") return <p>Loading session...</p>;
  if (!session) return null;

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">
        Buyers List (Welcome {session.user?.email})
      </h1>

      {/* Filters */}
      <div className="flex gap-2 mb-4">
        <input
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border p-2 rounded"
        />
        <select value={city} onChange={(e) => setCity(e.target.value)} className="border p-2 rounded">
          <option value="">All Cities</option>
          <option value="Chandigarh">Chandigarh</option>
          <option value="Mohali">Mohali</option>
          <option value="Zirakpur">Zirakpur</option>
          <option value="Panchkula">Panchkula</option>
          <option value="Other">Other</option>
        </select>
        <select value={propertyType} onChange={(e) => setPropertyType(e.target.value)} className="border p-2 rounded">
          <option value="">All Property Types</option>
          <option value="Apartment">Apartment</option>
          <option value="Villa">Villa</option>
          <option value="Plot">Plot</option>
          <option value="Office">Office</option>
          <option value="Retail">Retail</option>
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="border p-2 rounded">
          <option value="">All Status</option>
          <option value="New">New</option>
          <option value="Qualified">Qualified</option>
          <option value="Contacted">Contacted</option>
          <option value="Visited">Visited</option>
          <option value="Negotiation">Negotiation</option>
          <option value="Converted">Converted</option>
          <option value="Dropped">Dropped</option>
        </select>
      </div>

      {/* Buyers Table */}
      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className="w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2 border">Name</th>
              <th className="p-2 border">Phone</th>
              <th className="p-2 border">City</th>
              <th className="p-2 border">Property</th>
              <th className="p-2 border">Status</th>
              <th className="p-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {buyers.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center p-4">
                  No buyers found
                </td>
              </tr>
            ) : (
              buyers.map((b) => (
                <tr key={b.id}>
                  <td className="p-2 border">{b.fullName}</td>
                  <td className="p-2 border">{b.phone}</td>
                  <td className="p-2 border">{b.city}</td>
                  <td className="p-2 border">{b.propertyType}</td>
                  <td className="p-2 border">{b.status}</td>
                  <td className="p-2 border flex gap-2">
                    <button
                      onClick={() => setEditingBuyer(b)}
                      className="px-2 py-1 bg-blue-500 text-white rounded"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        setHistoryBuyer(b);
                        fetchHistory(b.id);
                      }}
                      className="px-2 py-1 bg-gray-500 text-white rounded"
                    >
                      History
                    </button>
                    <button
                      onClick={() => deleteBuyer(b.id)}
                      className="px-2 py-1 bg-red-500 text-white rounded"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}

      {/* Pagination */}
      <div className="flex justify-between mt-4">
        <button
          disabled={page <= 1}
          onClick={() => setPage((p) => p - 1)}
          className="px-3 py-1 border rounded disabled:opacity-50"
        >
          Previous
        </button>
        <span>
          Page {page} of {totalPages}
        </span>
        <button
          disabled={page >= totalPages}
          onClick={() => setPage((p) => p + 1)}
          className="px-3 py-1 border rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>

      {/* Edit Modal */}
      {editingBuyer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg w-96">
            <h2 className="text-lg font-bold mb-4">Edit Buyer</h2>
            <input
              value={editingBuyer.fullName}
              onChange={(e) =>
                setEditingBuyer({ ...editingBuyer, fullName: e.target.value })
              }
              placeholder="Full Name"
              className="border p-2 w-full mb-2"
            />
            <input
              value={editingBuyer.phone}
              onChange={(e) =>
                setEditingBuyer({ ...editingBuyer, phone: e.target.value })
              }
              placeholder="Phone"
              className="border p-2 w-full mb-2"
            />
            <select
              value={editingBuyer.status}
              onChange={(e) =>
                setEditingBuyer({ ...editingBuyer, status: e.target.value })
              }
              className="border p-2 w-full mb-2"
            >
              <option value="">Select Status</option>
              <option value="New">New</option>
              <option value="Qualified">Qualified</option>
              <option value="Contacted">Contacted</option>
              <option value="Visited">Visited</option>
              <option value="Negotiation">Negotiation</option>
              <option value="Converted">Converted</option>
              <option value="Dropped">Dropped</option>
            </select>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setEditingBuyer(null)}
                className="px-3 py-1 border rounded"
              >
                Cancel
              </button>
              <button
                onClick={updateBuyer}
                className="px-3 py-1 bg-blue-500 text-white rounded"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {historyBuyer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg w-96 max-h-[80vh] overflow-y-auto">
            <h2 className="text-lg font-bold mb-4">
              History for {historyBuyer.fullName}
            </h2>
            {history.length === 0 ? (
              <p>No history found</p>
            ) : (
              <ul>
                {history.map((h, i) => (
                  <li key={i} className="mb-2 border-b pb-1">
                    <p className="text-sm text-gray-500">
                      {new Date(h.changedAt).toLocaleString()} by {h.changedBy}
                    </p>
                    {Object.entries(h.diff).map(([field, value]) => (
                      <p key={field}>
                        <strong>{field}:</strong> {JSON.stringify(value)}
                      </p>
                    ))}
                  </li>
                ))}
              </ul>
            )}
            <div className="flex justify-end mt-4">
              <button
                onClick={() => setHistoryBuyer(null)}
                className="px-3 py-1 border rounded"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
