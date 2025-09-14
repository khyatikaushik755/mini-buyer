import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const history = await prisma.buyerHistory.findMany({
      where: { buyerId: params.id },
      orderBy: { changedAt: "desc" },
    });

    return NextResponse.json({ success: true, history });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, error: "Failed to fetch history" }, { status: 500 });
  }
}
