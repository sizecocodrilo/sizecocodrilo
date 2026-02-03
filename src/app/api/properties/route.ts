import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const userId = (session.user as any).id;
  const { searchParams } = new URL(request.url);

  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "12");
  const type = searchParams.get("type") || undefined;
  const status = searchParams.get("status") || undefined;
  const q = searchParams.get("q") || undefined;

  const where: any = { userId };

  if (type) {
    where.type = type;
  }

  if (status) {
    where.status = status;
  }

  if (q) {
    where.OR = [
      { city: { contains: q } },
      { title: { contains: q } },
      { address: { contains: q } },
    ];
  }

  try {
    const [properties, total] = await Promise.all([
      prisma.property.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.property.count({ where }),
    ]);

    return NextResponse.json({
      properties,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des biens:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const userId = (session.user as any).id;

  try {
    const body = await request.json();
    const {
      title,
      description,
      type,
      price,
      surface,
      rooms,
      bedrooms,
      address,
      city,
      zipCode,
      status,
    } = body;

    if (!title || !type) {
      return NextResponse.json(
        { error: "Le titre et le type sont requis" },
        { status: 400 }
      );
    }

    const property = await prisma.property.create({
      data: {
        title,
        description: description || null,
        type,
        price: price ?? null,
        surface: surface ?? null,
        rooms: rooms ?? null,
        bedrooms: bedrooms ?? null,
        address: address || null,
        city: city || null,
        zipCode: zipCode || null,
        status: status || "available",
        userId,
      },
    });

    return NextResponse.json(property, { status: 201 });
  } catch (error) {
    console.error("Erreur lors de la création du bien:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}
