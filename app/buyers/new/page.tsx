// app/buyers/new/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

// ------------------------
// 1️⃣ Zod schema for validation
// ------------------------
const buyerSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Invalid email").optional(),
  phone: z.string().min(10, "Phone must be 10–15 digits").max(15),
  city: z.enum(["Chandigarh", "Mohali", "Zirakpur", "Panchkula", "Other"]),
  propertyType: z.enum(["Apartment", "Villa", "Plot", "Office", "Retail"]),
  bhk: z.enum(["1", "2", "3", "4", "Studio"]).optional(),
  purpose: z.enum(["Buy", "Rent"]),
  budgetMin: z.number().optional(),
  budgetMax: z.number().optional(),
  timeline: z.enum(["0-3m", "3-6m", ">6m", "Exploring"]),
  source: z.enum(["Website", "Referral", "Walk_in", "Call", "Other"]),
  notes: z.string().max(1000).optional(),
  tags: z.array(z.string()).optional(),
});

// ------------------------
// 2️⃣ Form component
// ------------------------
export default function NewBuyerPage() {
  const [submitStatus, setSubmitStatus] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    control,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(buyerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      city: "Chandigarh",
      propertyType: "Apartment",
      bhk: undefined,
      purpose: "Buy",
      budgetMin: undefined,
      budgetMax: undefined,
      timeline: "0-3m",
      source: "Website",
      notes: "",
      tags: [],
    },
  });

  const propertyType = watch("propertyType");

  // ------------------------
  // Submit handler
  // ------------------------
  const onSubmit = async (data: any) => {
    try {
      const res = await fetch("/api/buyers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (result.success) {
        setSubmitStatus("Buyer created successfully!");
        reset();
      } else {
        setSubmitStatus("Error: " + result.error);
      }
    } catch (err: any) {
      setSubmitStatus("Error: " + err.message);
    }
  };

  return (
    <main style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>Create New Buyer</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Full Name */}
        <div>
          <label>Full Name</label>
          <input {...register("fullName")} />
          {errors.fullName && <p style={{ color: "red" }}>{errors.fullName.message}</p>}
        </div>

        {/* Email */}
        <div>
          <label>Email</label>
          <input {...register("email")} />
          {errors.email && <p style={{ color: "red" }}>{errors.email.message}</p>}
        </div>

        {/* Phone */}
        <div>
          <label>Phone</label>
          <input {...register("phone")} />
          {errors.phone && <p style={{ color: "red" }}>{errors.phone.message}</p>}
        </div>

        {/* City */}
        <div>
          <label>City</label>
          <select {...register("city")}>
            {["Chandigarh", "Mohali", "Zirakpur", "Panchkula", "Other"].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Property Type */}
        <div>
          <label>Property Type</label>
          <select {...register("propertyType")}>
            {["Apartment", "Villa", "Plot", "Office", "Retail"].map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        {/* BHK - conditional */}
        {(propertyType === "Apartment" || propertyType === "Villa") && (
          <div>
            <label>BHK</label>
            <select {...register("bhk")}>
              {["1", "2", "3", "4", "Studio"].map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Purpose */}
        <div>
          <label>Purpose</label>
          <select {...register("purpose")}>
            {["Buy", "Rent"].map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        {/* Budget */}
        <div>
          <label>Budget Min</label>
          <input type="number" {...register("budgetMin", { valueAsNumber: true })} />
        </div>

        <div>
          <label>Budget Max</label>
          <input type="number" {...register("budgetMax", { valueAsNumber: true })} />
        </div>

        {/* Timeline */}
        <div>
          <label>Timeline</label>
          <select {...register("timeline")}>
            {["0-3m", "3-6m", ">6m", "Exploring"].map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {/* Source */}
        <div>
          <label>Source</label>
          <select {...register("source")}>
            {["Website", "Referral", "Walk_in", "Call", "Other"].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Notes */}
        <div>
          <label>Notes</label>
          <textarea {...register("notes")} maxLength={1000}></textarea>
        </div>

        {/* Tags */}
        <div>
          <label>Tags (comma separated)</label>
          <Controller
            name="tags"
            control={control}
            render={({ field }) => (
              <input
                value={field.value?.join(",") || ""}
                onChange={(e) => field.onChange(e.target.value.split(",").map((t) => t.trim()))}
              />
            )}
          />
        </div>

        <button type="submit">Create Buyer</button>
      </form>

      {submitStatus && <p style={{ marginTop: "1rem" }}>{submitStatus}</p>}
    </main>
  );
}
