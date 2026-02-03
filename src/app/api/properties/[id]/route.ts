import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const userId = (session.user as any).id;

  try {
    const property = await prisma.property.findFirst({
      where: { id: params.id, userId },
      include: { leads: true },
    });

    if (!property) {
      return NextResponse.json(
        { error: "Bien non trouvé" },
        { status: 404 }
      );
    }

    return NextResponse.json(property);
  } catch (error) {
    console.error("Erreur lors de la récupération du bien:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const userId = (session.user as any).id;

  try {
    const existing = await prisma.property.findFirst({
      where: { id: params.id, userId },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Bien non trouvé" },
        { status: 404 }
      );
    }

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

    const property = await prisma.property.update({
      where: { id: params.id },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(type !== undefined && { type }),
        ...(price !== undefined && { price }),
        ...(surface !== undefined && { surface }),
        ...(rooms !== undefined && { rooms }),
        ...(bedrooms !== undefined && { bedrooms }),
        ...(address !== undefined && { address }),
        ...(city !== undefined && { city }),
        ...(zipCode !== undefined && { zipCode }),
        ...(status !== undefined && { status }),
      },
    });

    return NextResponse.json(property);
  } catch (error) {
    console.error("Erreur lors de la mise à jour du bien:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const userId = (session.user as any).id;

  try {
    const existing = await prisma.property.findFirst({
      where: { id: params.id, userId },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Bien non trouvé" },
        { status: 404 }
      );
    }

    await prisma.property.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: "Bien supprimé avec succès" });
  } catch (error) {
    console.error("Erreur lors de la suppression du bien:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}
