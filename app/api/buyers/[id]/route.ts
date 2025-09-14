// app/api/buyers/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// PATCH – update buyer + concurrency check + save history
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const buyerId = params.id;
    const body = await req.json();

    // Fetch existing buyer
    const existingBuyer = await prisma.buyer.findUnique({ where: { id: buyerId } });
    if (!existingBuyer) {
      return NextResponse.json({ success: false, error: "Buyer not found" }, { status: 404 });
    }

    // Concurrency check using updatedAt
    if (body.updatedAt && body.updatedAt !== existingBuyer.updatedAt.toISOString()) {
      return NextResponse.json({ success: false, error: "Stale edit detected" }, { status: 409 });
    }

    // Update buyer
    const updatedBuyer = await prisma.buyer.update({
      where: { id: buyerId },
      data: body,
    });

    // Compute diff (only changed fields)
    const changes: Record<string, any> = {};
    for (const key in body) {
      if ((existingBuyer as any)[key] !== body[key]) {
        changes[key] = { from: (existingBuyer as any)[key], to: body[key] };
      }
    }

    // Save history
    await prisma.buyerHistory.create({
      data: {
        buyerId,
        changedBy: "demo-user@example.com", // Replace with session.user.email
        changedAt: new Date(),
        diff: changes,
      },
    });

    return NextResponse.json({ success: true, buyer: updatedBuyer });
  } catch (error) {
    console.error("PATCH buyer error:", error);
    return NextResponse.json({ success: false, error: "Failed to update buyer" }, { status: 500 });
  }
}

// GET – fetch buyer history
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const history = await prisma.buyerHistory.findMany({
      where: { buyerId: params.id },
      orderBy: { changedAt: "desc" }, // latest first
    });
    return NextResponse.json({ success: true, history });
  } catch (error) {
    console.error("GET buyer history error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch history" }, { status: 500 });
  }
}

// DELETE – delete buyer
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.buyer.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true, message: "Buyer deleted" });
  } catch (error) {
    console.error("DELETE buyer error:", error);
    return NextResponse.json({ success: false, error: "Failed to delete buyer" }, { status: 500 });
  }
}
