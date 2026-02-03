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
  const stage = searchParams.get("stage");

  try {
    const where: any = { userId };
    if (stage) {
      where.stage = stage;
    }

    const leads = await prisma.lead.findMany({
      where,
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
      orderBy: { createdAt: "desc" },
    });

    // Compute stats
    const total = leads.length;
    const byStage: Record<string, number> = {
      new: 0,
      qualified: 0,
      proposal: 0,
      negotiation: 0,
      won: 0,
      lost: 0,
    };
    let totalValue = 0;
    let wonValue = 0;

    for (const lead of leads) {
      if (byStage[lead.stage] !== undefined) {
        byStage[lead.stage]++;
      }
      totalValue += lead.value || 0;
      if (lead.stage === "won") {
        wonValue += lead.value || 0;
      }
    }

    return NextResponse.json({
      leads,
      stats: {
        total,
        byStage,
        totalValue,
        wonValue,
      },
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des leads:", error);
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
      value,
      score,
      stage,
      priority,
      source,
      contactId,
      propertyId,
      nextAction,
      nextActionAt,
    } = body;

    if (!title) {
      return NextResponse.json(
        { error: "Le titre est requis" },
        { status: 400 }
      );
    }

    const lead = await prisma.lead.create({
      data: {
        title,
        description: description || null,
        value: value != null ? parseFloat(value) : null,
        score: score != null ? parseInt(score) : 0,
        stage: stage || "new",
        priority: priority || "medium",
        source: source || null,
        contactId: contactId || null,
        propertyId: propertyId || null,
        nextAction: nextAction || null,
        nextActionAt: nextActionAt ? new Date(nextActionAt) : null,
        userId,
      },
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

    return NextResponse.json(lead, { status: 201 });
  } catch (error) {
    console.error("Erreur lors de la création du lead:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}
