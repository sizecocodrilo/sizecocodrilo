import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendEmail, interpolateTemplate } from "@/lib/email";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const userId = (session.user as any).id;

    const campaign = await prisma.campaign.findFirst({
      where: { id: params.id, userId },
      include: {
        campaignContacts: {
          where: { status: "pending" },
          include: {
            contact: true,
          },
        },
      },
    });

    if (!campaign) {
      return NextResponse.json(
        { error: "Campagne non trouvée" },
        { status: 404 }
      );
    }

    if (!campaign.subject || !campaign.body) {
      return NextResponse.json(
        { error: "L'objet et le contenu de l'email sont requis" },
        { status: 400 }
      );
    }

    if (campaign.campaignContacts.length === 0) {
      return NextResponse.json(
        { error: "Aucun contact en attente d'envoi" },
        { status: 400 }
      );
    }

    // Update campaign status to active
    await prisma.campaign.update({
      where: { id: params.id },
      data: {
        status: "active",
        startedAt: campaign.startedAt || new Date(),
      },
    });

    let totalSent = 0;

    for (const campaignContact of campaign.campaignContacts) {
      const contact = campaignContact.contact;

      const variables: Record<string, string> = {
        firstName: contact.firstName,
        lastName: contact.lastName,
        email: contact.email,
        agency: contact.agency || "",
        city: contact.city || "",
        phone: contact.phone || "",
      };

      const personalizedSubject = interpolateTemplate(
        campaign.subject,
        variables
      );
      const personalizedBody = interpolateTemplate(campaign.body, variables);

      try {
        await sendEmail({
          to: contact.email,
          subject: personalizedSubject,
          html: personalizedBody,
        });

        // Update campaign contact status
        await prisma.campaignContact.update({
          where: { id: campaignContact.id },
          data: {
            status: "sent",
            lastSentAt: new Date(),
            currentStep: campaignContact.currentStep + 1,
          },
        });

        // Create email log
        await prisma.emailLog.create({
          data: {
            subject: personalizedSubject,
            body: personalizedBody,
            status: "sent",
            contactId: contact.id,
            campaignId: campaign.id,
          },
        });

        totalSent++;
      } catch (emailError) {
        console.error(
          `Erreur d'envoi à ${contact.email}:`,
          emailError
        );

        await prisma.campaignContact.update({
          where: { id: campaignContact.id },
          data: { status: "bounced" },
        });
      }
    }

    // Update campaign total sent counter
    await prisma.campaign.update({
      where: { id: params.id },
      data: {
        totalSent: { increment: totalSent },
      },
    });

    return NextResponse.json({
      message: `Campagne envoyée avec succès`,
      totalSent,
      totalContacts: campaign.campaignContacts.length,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Erreur lors de l'envoi de la campagne" },
      { status: 500 }
    );
  }
}
