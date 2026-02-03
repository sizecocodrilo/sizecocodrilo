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
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        name: true,
        email: true,
        company: true,
        phone: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Utilisateur introuvable" },
        { status: 404 }
      );
    }

    // Read SMTP config from environment variables
    const smtpHost = process.env.SMTP_HOST;
    const smtp = smtpHost
      ? {
          host: smtpHost,
          port: parseInt(process.env.SMTP_PORT || "587", 10),
          secure: process.env.SMTP_SECURE === "true",
          user: process.env.SMTP_USER || "",
        }
      : null;

    return NextResponse.json({
      ...user,
      smtp,
    });
  } catch (error) {
    console.error("Erreur lors de la r\u00e9cup\u00e9ration des param\u00e8tres:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json(
      { error: "Non autoris\u00e9" },
      { status: 401 }
    );
  }

  const userId = (session.user as any).id;

  try {
    const body = await request.json();
    const { name, email, company, phone } = body;

    // Validate required fields
    if (!name || !email) {
      return NextResponse.json(
        { error: "Le nom et l'email sont obligatoires" },
        { status: 400 }
      );
    }

    // Check if email is already taken by another user
    const existingUser = await prisma.user.findFirst({
      where: {
        email,
        NOT: { id: userId },
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Cet email est d\u00e9j\u00e0 utilis\u00e9 par un autre compte" },
        { status: 409 }
      );
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        name,
        email,
        company: company || null,
        phone: phone || null,
      },
      select: {
        name: true,
        email: true,
        company: true,
        phone: true,
      },
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error("Erreur lors de la mise \u00e0 jour des param\u00e8tres:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}
