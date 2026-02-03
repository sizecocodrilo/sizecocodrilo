import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Create demo user
  const password = await bcrypt.hash("demo1234", 12);
  const user = await prisma.user.upsert({
    where: { email: "demo@prospectimmo.fr" },
    update: {},
    create: {
      name: "Jean Dupont",
      email: "demo@prospectimmo.fr",
      password,
      company: "ProspectImmo Demo",
      phone: "06 12 34 56 78",
    },
  });

  // Create contacts (real estate agents)
  const contacts = await Promise.all([
    prisma.contact.create({
      data: {
        firstName: "Marie",
        lastName: "Martin",
        email: "marie.martin@century21.fr",
        phone: "06 11 22 33 44",
        agency: "Century 21 Paris",
        city: "Paris",
        zipCode: "75008",
        position: "Directrice d'agence",
        status: "interested",
        score: 85,
        source: "manual",
        userId: user.id,
      },
    }),
    prisma.contact.create({
      data: {
        firstName: "Pierre",
        lastName: "Durand",
        email: "p.durand@orpi.fr",
        phone: "06 55 66 77 88",
        agency: "ORPI Lyon",
        city: "Lyon",
        zipCode: "69003",
        position: "Agent immobilier",
        status: "contacted",
        score: 60,
        source: "import",
        userId: user.id,
      },
    }),
    prisma.contact.create({
      data: {
        firstName: "Sophie",
        lastName: "Lefebvre",
        email: "sophie.lefebvre@laforet.com",
        phone: "06 99 88 77 66",
        agency: "Laforêt Bordeaux",
        city: "Bordeaux",
        zipCode: "33000",
        position: "Responsable commerciale",
        status: "new",
        score: 40,
        source: "manual",
        userId: user.id,
      },
    }),
    prisma.contact.create({
      data: {
        firstName: "Thomas",
        lastName: "Bernard",
        email: "t.bernard@stephaneplaza.com",
        phone: "06 22 33 44 55",
        agency: "Stéphane Plaza Immobilier",
        city: "Marseille",
        zipCode: "13001",
        position: "Agent immobilier",
        status: "negotiating",
        score: 75,
        source: "manual",
        userId: user.id,
      },
    }),
    prisma.contact.create({
      data: {
        firstName: "Isabelle",
        lastName: "Moreau",
        email: "i.moreau@guy-hoquet.com",
        phone: "06 44 55 66 77",
        agency: "Guy Hoquet Toulouse",
        city: "Toulouse",
        zipCode: "31000",
        position: "Directrice d'agence",
        status: "client",
        score: 95,
        source: "import",
        userId: user.id,
      },
    }),
  ]);

  // Create properties
  const properties = await Promise.all([
    prisma.property.create({
      data: {
        title: "Appartement T3 Haussmannien",
        description: "Bel appartement haussmannien rénové, parquet, moulures, lumineux",
        type: "apartment",
        status: "available",
        price: 450000,
        surface: 75,
        rooms: 3,
        bedrooms: 2,
        city: "Paris",
        zipCode: "75009",
        address: "15 rue de la Paix",
        userId: user.id,
      },
    }),
    prisma.property.create({
      data: {
        title: "Maison avec jardin",
        description: "Maison familiale avec grand jardin arboré, garage double",
        type: "house",
        status: "available",
        price: 380000,
        surface: 140,
        rooms: 6,
        bedrooms: 4,
        city: "Lyon",
        zipCode: "69005",
        address: "8 chemin des Vignes",
        userId: user.id,
      },
    }),
    prisma.property.create({
      data: {
        title: "Studio meublé centre-ville",
        description: "Studio entièrement meublé et équipé, idéal investissement locatif",
        type: "apartment",
        status: "under_offer",
        price: 120000,
        surface: 25,
        rooms: 1,
        bedrooms: 0,
        city: "Bordeaux",
        zipCode: "33000",
        address: "3 place de la Bourse",
        userId: user.id,
      },
    }),
  ]);

  // Create campaigns
  const campaign = await prisma.campaign.create({
    data: {
      name: "Prospection agents Paris Q1 2026",
      description: "Campagne de prospection pour les agents immobiliers parisiens",
      type: "email",
      status: "active",
      subject: "Collaboration immobilière - Biens exclusifs disponibles",
      body: "<p>Bonjour {{firstName}},</p><p>Je me permets de vous contacter car nous avons actuellement des biens exclusifs sur votre secteur qui pourraient intéresser vos clients.</p><p>Seriez-vous disponible pour un échange cette semaine ?</p><p>Cordialement,<br>Jean Dupont</p>",
      delayDays: 3,
      maxFollowUps: 3,
      totalSent: 2,
      totalOpened: 1,
      startedAt: new Date(),
      userId: user.id,
    },
  });

  // Link contacts to campaign
  await Promise.all(
    contacts.slice(0, 3).map((contact) =>
      prisma.campaignContact.create({
        data: {
          campaignId: campaign.id,
          contactId: contact.id,
          status: "sent",
          lastSentAt: new Date(),
        },
      })
    )
  );

  // Create leads
  await Promise.all([
    prisma.lead.create({
      data: {
        title: "Vente T3 Paris 9ème via Century 21",
        value: 450000,
        score: 80,
        stage: "negotiation",
        priority: "high",
        source: "campaign",
        nextAction: "Envoyer le compromis de vente",
        contactId: contacts[0].id,
        propertyId: properties[0].id,
        userId: user.id,
      },
    }),
    prisma.lead.create({
      data: {
        title: "Collaboration ORPI Lyon - Maison",
        value: 380000,
        score: 55,
        stage: "qualified",
        priority: "medium",
        source: "campaign",
        nextAction: "Organiser une visite",
        contactId: contacts[1].id,
        propertyId: properties[1].id,
        userId: user.id,
      },
    }),
    prisma.lead.create({
      data: {
        title: "Investisseur via Laforêt Bordeaux",
        value: 120000,
        score: 35,
        stage: "new",
        priority: "low",
        source: "referral",
        contactId: contacts[2].id,
        propertyId: properties[2].id,
        userId: user.id,
      },
    }),
  ]);

  // Create email templates
  await Promise.all([
    prisma.emailTemplate.create({
      data: {
        name: "Premier contact - Prospection",
        subject: "Collaboration immobilière - {{agency}}",
        body: "<p>Bonjour {{firstName}},</p><p>Je suis {{senderName}} et je travaille dans le secteur immobilier sur {{city}}.</p><p>Nous avons actuellement plusieurs biens exclusifs qui pourraient intéresser vos clients. Je serais ravi de vous les présenter lors d'un bref échange téléphonique.</p><p>Seriez-vous disponible cette semaine pour un appel de 10 minutes ?</p><p>Bien cordialement,<br>{{senderName}}</p>",
        category: "prospection",
        userId: user.id,
      },
    }),
    prisma.emailTemplate.create({
      data: {
        name: "Relance - Pas de réponse",
        subject: "Re: Collaboration immobilière - {{agency}}",
        body: "<p>Bonjour {{firstName}},</p><p>Je me permets de revenir vers vous suite à mon précédent email.</p><p>Nous avons de nouveaux biens disponibles sur votre secteur qui pourraient parfaitement correspondre aux recherches de vos clients.</p><p>N'hésitez pas à me contacter si vous souhaitez en discuter.</p><p>Cordialement,<br>{{senderName}}</p>",
        category: "follow-up",
        userId: user.id,
      },
    }),
    prisma.emailTemplate.create({
      data: {
        name: "Présentation de biens",
        subject: "Biens exclusifs disponibles - {{city}}",
        body: "<p>Bonjour {{firstName}},</p><p>Suite à notre échange, voici une sélection de biens exclusifs disponibles sur {{city}} :</p><ul><li>{{propertyList}}</li></ul><p>Je reste à votre disposition pour organiser des visites.</p><p>Bien cordialement,<br>{{senderName}}</p>",
        category: "presentation",
        userId: user.id,
      },
    }),
  ]);

  console.log("Seed data created successfully!");
  console.log("Demo account: demo@prospectimmo.fr / demo1234");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
