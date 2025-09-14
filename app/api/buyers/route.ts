// app/api/buyers/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") || "";
    const city = searchParams.get("city") || "";
    const propertyType = searchParams.get("propertyType") || "";
    const status = searchParams.get("status") || "";
    const page = Number(searchParams.get("page") || "1");
    const pageSize = Number(searchParams.get("pageSize") || "5");

    // Example: fetch buyers with filters
    const where: any = {};
    if (q) where.fullName = { contains: q, mode: "insensitive" };
    if (city) where.city = city;
    if (propertyType) where.propertyType = propertyType;
    if (status) where.status = status;

    const buyers = await prisma.buyer.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { updatedAt: "desc" }, // latest first
    });

    const total = await prisma.buyer.count({ where });
    const totalPages = Math.ceil(total / pageSize);

    return NextResponse.json({
      success: true,
      buyers,
      pagination: { page, totalPages },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, error: "Failed to fetch buyers" }, { status: 500 });
  }
}
