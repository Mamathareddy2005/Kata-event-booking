import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const events = [
    {
      code: "EVT001",
      name: "Hyderabad Music Festival",
      venue: "Gachibowli Stadium",
      city: "Hyderabad",
      category: "Music",
      dateTime: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      price: 999,
      seatsAvailable: 500
    },
    {
      code: "EVT002",
      name: "Stand-up Comedy Night",
      venue: "Shilpakala Vedika",
      city: "Hyderabad",
      category: "Comedy",
      dateTime: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      price: 599,
      seatsAvailable: 150
    },
    {
      code: "EVT003",
      name: "Tech & Innovation Summit",
      venue: "HITEX Exhibition Centre",
      city: "Hyderabad",
      category: "Workshop",
      dateTime: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      price: 1499,
      seatsAvailable: 300
    }
  ];

  for (const event of events) {
    await prisma.event.upsert({
      where: { code: event.code },
      update: {},
      create: event
    });
  }

  console.log(`Seeded ${events.length} sample events.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
