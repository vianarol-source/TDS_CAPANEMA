import { PrismaClient, Role, ServicePointType, SessionType, CategoryType } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const organization = await prisma.organization.create({
    data: { name: "Feira Brasil Agro", slug: "feira-brasil-agro" },
  });

  const organizer = await prisma.userProfile.create({
    data: {
      supabaseUserId: "seed-organizer",
      email: "organizador@demo.feiras.app",
      fullName: "Organizador Demo",
      role: Role.organizer,
      organizationId: organization.id,
    },
  });
  await prisma.identityLink.create({
    data: { userProfileId: organizer.id, hiEventsOrganizerId: "seed-hi-events-organizer" },
  });

  await prisma.userProfile.create({
    data: { supabaseUserId: "seed-admin", email: "admin@demo.feiras.app", role: Role.admin },
  });

  const visitor = await prisma.userProfile.create({
    data: { supabaseUserId: "seed-visitor", email: "visitante@demo.feiras.app", role: Role.visitor },
  });

  const event = await prisma.event.create({
    data: {
      organizationId: organization.id,
      hiEventsEventId: "seed-hi-events-event",
      name: "Feira Brasil Agro 2027",
      slug: "feira-brasil-agro-2027",
      startsAt: new Date("2027-03-10T09:00:00-03:00"),
      endsAt: new Date("2027-03-13T18:00:00-03:00"),
      status: "published",
    },
  });

  const [pavilionA, pavilionB] = await Promise.all([
    prisma.pavilion.create({ data: { eventId: event.id, name: "Pavilhão A", order: 1 } }),
    prisma.pavilion.create({ data: { eventId: event.id, name: "Pavilhão B", order: 2 } }),
  ]);

  const categoriaMaquinas = await prisma.category.create({
    data: { eventId: event.id, type: CategoryType.exhibitor, name: "Máquinas Agrícolas" },
  });
  const categoriaEnergia = await prisma.category.create({
    data: { eventId: event.id, type: CategoryType.exhibitor, name: "Energia Solar" },
  });

  const exhibitorNames: Array<[string, string]> = [
    ["AgroMax Máquinas Ltda.", "AgroMax"],
    ["SolarField Energia S.A.", "SolarField"],
    ["Irriga Tech Ltda.", "IrrigaTech"],
    ["GraoForte Sementes Ltda.", "GraoForte"],
    ["AgroFinance Crédito Rural S.A.", "AgroFinance"],
    ["EcoFértil Insumos Ltda.", "EcoFértil"],
  ];

  for (const [index, [legalName, tradeName]] of exhibitorNames.entries()) {
    const pavilion = index % 2 === 0 ? pavilionA : pavilionB;
    const exhibitor = await prisma.exhibitor.create({
      data: {
        eventId: event.id,
        legalName,
        tradeName,
        description: `${tradeName} — expositor de demonstração para desenvolvimento local.`,
        categories: {
          create: [{ categoryId: index % 3 === 0 ? categoriaEnergia.id : categoriaMaquinas.id }],
        },
      },
    });

    await prisma.stand.create({
      data: {
        eventId: event.id,
        pavilionId: pavilion.id,
        exhibitorId: exhibitor.id,
        code: `${pavilion.name.slice(-1)}-${100 + index}`,
        areaSqm: 24,
      },
    });

    await prisma.product.create({
      data: {
        exhibitorId: exhibitor.id,
        name: `Produto destaque ${tradeName}`,
        description: "Produto de demonstração do seed.",
      },
    });

    await prisma.crmPipelineStage.createMany({
      data: [
        { exhibitorId: exhibitor.id, name: "Novo", order: 1 },
        { exhibitorId: exhibitor.id, name: "Qualificado", order: 2 },
        { exhibitorId: exhibitor.id, name: "Reunião", order: 3 },
        { exhibitorId: exhibitor.id, name: "Proposta", order: 4 },
        { exhibitorId: exhibitor.id, name: "Fechado", order: 5 },
      ],
    });
  }

  const auditorio1 = await prisma.venue.create({ data: { pavilionId: pavilionA.id, name: "Auditório 1", capacity: 150 } });
  const auditorio2 = await prisma.venue.create({ data: { pavilionId: pavilionB.id, name: "Auditório 2", capacity: 80 } });

  const sessionTopics = [
    ["O futuro da mecanização agrícola", SessionType.talk, auditorio1.id],
    ["Energia solar em propriedades rurais", SessionType.talk, auditorio2.id],
    ["Workshop: irrigação de precisão", SessionType.workshop, auditorio1.id],
    ["Crédito rural para pequenos produtores", SessionType.talk, auditorio2.id],
  ] as const;

  const now = new Date("2027-03-10T09:00:00-03:00");
  for (const [index, [title, type, venueId]] of sessionTopics.entries()) {
    const startsAt = new Date(now.getTime() + index * 90 * 60_000);
    await prisma.session.create({
      data: {
        eventId: event.id,
        venueId,
        type,
        title,
        startsAt,
        endsAt: new Date(startsAt.getTime() + 60 * 60_000),
        capacity: 100,
      },
    });
  }

  const servicePoints: Array<[ServicePointType, string]> = [
    [ServicePointType.restaurant, "Praça de Alimentação Central"],
    [ServicePointType.parking, "Estacionamento Principal"],
    [ServicePointType.restroom, "Sanitários - Pavilhão A"],
    [ServicePointType.first_aid, "Posto de Primeiros Socorros"],
    [ServicePointType.security, "Central de Segurança"],
    [ServicePointType.transport, "Ponto de Ônibus/Vans"],
    [ServicePointType.hotel, "Hotel Parceiro Central"],
  ];
  await prisma.servicePoint.createMany({
    data: servicePoints.map(([type, name]) => ({ eventId: event.id, type, name })),
  });

  await prisma.faq.createMany({
    data: [
      { eventId: event.id, question: "Qual o horário de funcionamento?", answer: "Das 9h às 18h, todos os dias do evento.", order: 1 },
      { eventId: event.id, question: "Posso levar acompanhante?", answer: "Sim, desde que também possua ingresso válido.", order: 2 },
    ],
  });

  await prisma.pointRule.createMany({
    data: [
      { eventId: event.id, action: "stand.visited", points: 10, dailyLimit: 200 },
      { eventId: event.id, action: "session.attended", points: 20 },
      { eventId: event.id, action: "survey.answered", points: 15 },
    ],
  });

  console.log("Seed concluído:", { organization: organization.slug, event: event.slug, visitor: visitor.email });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
