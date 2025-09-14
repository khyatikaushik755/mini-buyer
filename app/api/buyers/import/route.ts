import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import Papa from "papaparse";
import { z } from "zod";

// CSV row schema
const buyerSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().min(10).max(15),
  city: z.enum(["Chandigarh", "Mohali", "Zirakpur", "Panchkula", "Other"]),
  propertyType: z.enum(["Apartment", "Villa", "Plot", "Office", "Retail"]),
  bhk: z.enum(["1","2","3","4","Studio"]).optional(),
  purpose: z.enum(["Buy","Rent"]),
  budgetMin: z.preprocess((val) => (val ? Number(val) : undefined), z.number().optional()),
  budgetMax: z.preprocess((val) => (val ? Number(val) : undefined), z.number().optional()),
  timeline: z.enum(["0-3m","3-6m",">6m","Exploring"]),
  source: z.enum(["Website","Referral","Walk-in","Call","Other"]),
  notes: z.string().max(1000).optional(),
  tags: z.string().optional(),
  status: z.enum(["New","Qualified","Contacted","Visited","Negotiation","Converted","Dropped"]).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    if (!file) return NextResponse.json({ success: false, error: "No file uploaded" }, { status: 400 });

    const text = await file.text();
    const parsed = Papa.parse(text, { header: true });
    const rows = parsed.data as Record<string, any>[];

    const validRows: any[] = [];
    const errors: { row: number; message: string }[] = [];

    rows.forEach((row, idx) => {
      const result = buyerSchema.safeParse(row);
      if (result.success) {
        validRows.push(result.data);
      } else {
        // Format Zod issues nicely
        const messages = result.error.issues.map(i => `${i.path.join(".")}: ${i.message}`).join("; ");
        errors.push({ row: idx + 2, message: messages }); // +2 for header row
      }
    });

    if (validRows.length) {
      await prisma.$transaction(validRows.map((r) => prisma.buyer.create({ data: r })));
    }

    return NextResponse.json({ success: true, inserted: validRows.length, errors });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, error: "Import failed" }, { status: 500 });
  }
}
