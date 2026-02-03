import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json(
      { error: "Non autoris\u00e9" },
      { status: 401 }
    );
  }

  const userId = (session.user as any).id;

  try {
    const [
      totalContacts,
      activeCampaigns,
      totalLeads,
      wonLeads,
      recentContacts,
      campaignStats,
    ] = await Promise.all([
      prisma.contact.count({ where: { userId } }),
      prisma.campaign.count({ where: { userId, status: "active" } }),
      prisma.lead.count({ where: { userId } }),
      prisma.lead.count({ where: { userId, stage: "won" } }),
      prisma.contact.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          agency: true,
          status: true,
          createdAt: true,
        },
      }),
      prisma.campaign.findMany({
        where: { userId },
        orderBy: { updatedAt: "desc" },
        take: 5,
        select: {
          id: true,
          name: true,
          status: true,
          totalSent: true,
          totalOpened: true,
          totalClicked: true,
          totalReplied: true,
          startedAt: true,
        },
      }),
    ]);

    return NextResponse.json({
      totalContacts,
      activeCampaigns,
      totalLeads,
      wonLeads,
      recentContacts,
      campaignStats,
    });
  } catch (error) {
    console.error("Erreur lors de la r\u00e9cup\u00e9ration des statistiques:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}
