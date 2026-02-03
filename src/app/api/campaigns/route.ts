import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const userId = (session.user as any).id;
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");

  const where: any = { userId };
  if (status) where.status = status;

  const campaigns = await prisma.campaign.findMany({
    where,
    include: {
      _count: { select: { campaignContacts: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ campaigns });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const userId = (session.user as any).id;
  const body = await req.json();
  const { name, description, type, subject, body: emailBody, contactIds, delayDays, maxFollowUps, scheduledAt } = body;

  if (!name) {
    return NextResponse.json({ error: "Le nom est requis" }, { status: 400 });
  }

  const campaign = await prisma.campaign.create({
    data: {
      name,
      description,
      type: type || "email",
      subject,
      body: emailBody,
      delayDays: delayDays || 3,
      maxFollowUps: maxFollowUps || 3,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
      userId,
    },
  });

  if (contactIds && contactIds.length > 0) {
    await prisma.campaignContact.createMany({
      data: contactIds.map((contactId: string) => ({
        campaignId: campaign.id,
        contactId,
      })),
    });
  }

  return NextResponse.json(campaign, { status: 201 });
}
