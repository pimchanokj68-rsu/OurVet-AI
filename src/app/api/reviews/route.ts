import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getBangkokDateIso } from "@/lib/dateUtils";
import { prisma } from "@/lib/prisma";
import { parseFiniteNumber } from "@/lib/validation";

export async function GET() {
  try {
    const rows = await prisma.userReview.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 24,
    });
    const reviews = rows.map((r) => ({
      id: r.id,
      userId: r.userId,
      authorName: r.authorName,
      petLabel: r.petLabel,
      breedLabel: r.breedLabel,
      rating: r.rating,
      comment: r.comment,
      createdAt: getBangkokDateIso(r.createdAt),
    }));
    return NextResponse.json({ reviews });
  } catch (error) {
    console.error("List reviews error:", error);
    return NextResponse.json({ error: "ไม่สามารถโหลดรีวิวได้" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "กรุณาเข้าสู่ระบบก่อนเขียนรีวิว" }, { status: 401 });
    }
    if (user.role !== "OWNER") {
      return NextResponse.json(
        { error: "เฉพาะบัญชีเจ้าของสัตว์เลี้ยงเท่านั้นที่สามารถเขียนรีวิวได้" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const ratingRaw = parseFiniteNumber(body.rating, { min: 1, max: 5 });
    if (ratingRaw === null || !Number.isInteger(ratingRaw)) {
      return NextResponse.json({ error: "กรุณาให้คะแนนตั้งแต่ 1 ถึง 5 ดาว" }, { status: 400 });
    }

    const comment = String(body.comment || "").trim();
    if (comment.length < 8 || comment.length > 500) {
      return NextResponse.json(
        { error: "กรุณาเขียนรีวิวอย่างน้อย 8 ตัวอักษร (สูงสุด 500 ตัวอักษร)" },
        { status: 400 }
      );
    }

    const petLabelRaw = String(body.petLabel || "").trim().slice(0, 60);
    const breedLabelRaw = String(body.breedLabel || "").trim().slice(0, 60);

    const created = await prisma.userReview.create({
      data: {
        userId: user.id,
        authorName: user.name,
        petLabel: petLabelRaw || "เจ้าของสัตว์เลี้ยง",
        breedLabel: breedLabelRaw || "สุนัขและแมว",
        rating: ratingRaw,
        comment,
      },
    });

    return NextResponse.json(
      {
        review: {
          id: created.id,
          userId: created.userId,
          authorName: created.authorName,
          petLabel: created.petLabel,
          breedLabel: created.breedLabel,
          rating: created.rating,
          comment: created.comment,
          createdAt: getBangkokDateIso(created.createdAt),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create review error:", error);
    return NextResponse.json({ error: "ไม่สามารถบันทึกรีวิวได้" }, { status: 500 });
  }
}
