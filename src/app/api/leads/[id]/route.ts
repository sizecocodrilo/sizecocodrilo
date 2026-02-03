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
    const lead = await prisma.lead.findFirst({
      where: { id: params.id, userId },
      include: {
        contact: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            agency: true,
          },
        },
        property: {
          select: {
            id: true,
            title: true,
            type: true,
            price: true,
            city: true,
          },
        },
      },
    });

    if (!lead) {
      return NextResponse.json(
        { error: "Lead non trouvé" },
        { status: 404 }
      );
    }

    return NextResponse.json(lead);
  } catch (error) {
    console.error("Erreur lors de la récupération du lead:", error);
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
    // Verify ownership
    const existing = await prisma.lead.findFirst({
      where: { id: params.id, userId },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Lead non trouvé" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const {
      title,
      description,
      value,
      score,
      stage,
      priority,
      source,
      contactId,
      propertyId,
      nextAction,
      nextActionAt,
      lostReason,
    } = body;

    // Build update data
    const updateData: any = {};

    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (value !== undefined) updateData.value = value != null ? parseFloat(value) : null;
    if (score !== undefined) updateData.score = parseInt(score);
    if (priority !== undefined) updateData.priority = priority;
    if (source !== undefined) updateData.source = source;
    if (contactId !== undefined) updateData.contactId = contactId || null;
    if (propertyId !== undefined) updateData.propertyId = propertyId || null;
    if (nextAction !== undefined) updateData.nextAction = nextAction;
    if (nextActionAt !== undefined) {
      updateData.nextActionAt = nextActionAt ? new Date(nextActionAt) : null;
    }
    if (lostReason !== undefined) updateData.lostReason = lostReason;

    // Handle stage transitions
    if (stage !== undefined && stage !== existing.stage) {
      updateData.stage = stage;

      if (stage === "won") {
        updateData.wonAt = new Date();
        updateData.lostAt = null;
        updateData.lostReason = null;
      } else if (stage === "lost") {
        updateData.lostAt = new Date();
        updateData.wonAt = null;
        if (lostReason !== undefined) {
          updateData.lostReason = lostReason;
        }
      } else {
        // Moving back to an active stage clears won/lost dates
        if (existing.stage === "won" || existing.stage === "lost") {
          updateData.wonAt = null;
          updateData.lostAt = null;
          updateData.lostReason = null;
        }
      }
    }

    const lead = await prisma.lead.update({
      where: { id: params.id },
      data: updateData,
      include: {
        contact: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        property: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    return NextResponse.json(lead);
  } catch (error) {
    console.error("Erreur lors de la mise à jour du lead:", error);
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
    const existing = await prisma.lead.findFirst({
      where: { id: params.id, userId },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Lead non trouvé" },
        { status: 404 }
      );
    }

    await prisma.lead.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: "Lead supprimé avec succès" });
  } catch (error) {
    console.error("Erreur lors de la suppression du lead:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}
