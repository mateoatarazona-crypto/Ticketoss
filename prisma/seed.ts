import { addDays, addHours } from "date-fns";
import { faker } from "@faker-js/faker";
import { PrismaClient, EventStatus, OrderStatus, Prisma, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

const eventTags = [
  "music",
  "tech",
  "design",
  "startups",
  "wellness",
  "food",
  "art",
  "networking",
  "sports",
  "marketing",
];

const cities = [
  { city: "Madrid", country: "Spain", lat: 40.4168, lng: -3.7038 },
  { city: "Barcelona", country: "Spain", lat: 41.3851, lng: 2.1734 },
  { city: "Lisbon", country: "Portugal", lat: 38.7223, lng: -9.1393 },
  { city: "Bogotá", country: "Colombia", lat: 4.711, lng: -74.0721 },
  { city: "Buenos Aires", country: "Argentina", lat: -34.6037, lng: -58.3816 },
  { city: "Mexico City", country: "Mexico", lat: 19.4326, lng: -99.1332 },
];

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");

async function seed() {
  const existing = await prisma.event.count();
  if (existing > 0) {
    console.info("Seed skipped: data already present.");
    return;
  }

  const organizers = await Promise.all(
    Array.from({ length: 5 }).map(async (_, index) => {
      const name = faker.company.name();
      return prisma.organizer.create({
        data: {
          name,
          slug: slugify(`${name}-${index}`),
          tagline: faker.company.catchPhrase(),
          avatarUrl: faker.image.urlPicsumPhotos({ width: 256, height: 256 }),
          website: faker.internet.url(),
          social: {
            instagram: faker.internet.url(),
            x: faker.internet.url(),
            linkedin: faker.internet.url(),
          },
          followers: faker.number.int({ min: 250, max: 5000 }),
        },
      });
    })
  );

  const venues = await Promise.all(
    cities.slice(0, 5).map((location) =>
      prisma.venue.create({
        data: {
          name: `${faker.company.buzzNoun()} Hall`,
          street: faker.location.streetAddress(),
          ...location,
        },
      })
    )
  );

  await prisma.user.create({
    data: {
      name: "Admin",
      email: "admin@ticketoss.dev",
      role: UserRole.ADMIN,
    },
  });

  const attendeeUsers = await prisma.$transaction(
    Array.from({ length: 6 }).map(() =>
      prisma.user.create({
        data: {
          name: faker.person.fullName(),
          email: faker.internet.email(),
          role: UserRole.USER,
        },
      })
    )
  );

  const events = await Promise.all(
    Array.from({ length: 20 }).map(async (_, index) => {
      const organizer = faker.helpers.arrayElement(organizers);
      const venue = faker.helpers.arrayElement(venues);
      const start = faker.date.between({
        from: addDays(new Date(), -15),
        to: addDays(new Date(), 45),
      });
      const end = addHours(start, faker.number.int({ min: 2, max: 8 }));
      const title = faker.company.catchPhrase();
      const status = start < new Date() ? EventStatus.ENDED : EventStatus.PUBLISHED;
      const featured = index < 5;
      const minPrice = faker.number.int({ min: 20, max: 60 });
      const maxPrice = minPrice + faker.number.int({ min: 15, max: 120 });
      const tags = faker.helpers.arrayElements(eventTags, faker.number.int({ min: 2, max: 4 }));

      return prisma.event.create({
        data: {
          title,
          slug: slugify(`${title}-${index}`),
          description: faker.lorem.paragraphs(3, "\n\n"),
          excerpt: faker.lorem.sentence({ min: 8, max: 16 }),
          coverUrl: faker.image.urlLoremFlickr({
            category: "concert",
            width: 1600,
            height: 900,
          }),
          startAt: start,
          endAt: end,
          status,
          featured,
          heroPriority: featured ? 100 - index : faker.number.int({ min: 0, max: 50 }),
          priceMin: new Prisma.Decimal(minPrice),
          priceMax: new Prisma.Decimal(maxPrice),
          currency: "EUR",
          tags,
          organizer: {
            connect: { id: organizer.id },
          },
          venue: {
            connect: { id: venue.id },
          },
          ticketTypes: {
            create: [
              {
                name: "General Admission",
                price: new Prisma.Decimal(minPrice),
                currency: "EUR",
                quantityTotal: 300,
                quantitySold: faker.number.int({ min: 20, max: 180 }),
              },
              {
                name: "VIP Lounge",
                price: new Prisma.Decimal(maxPrice),
                currency: "EUR",
                quantityTotal: 80,
                quantitySold: faker.number.int({ min: 5, max: 40 }),
              },
            ],
          },
        },
        include: { ticketTypes: true },
      });
    })
  );

  await prisma.$transaction(
    events.slice(0, 5).map((event) =>
      prisma.order.create({
        data: {
          eventId: event.id,
          userId: faker.helpers.arrayElement(attendeeUsers).id,
          status: faker.helpers.arrayElement([
            OrderStatus.PAID,
            OrderStatus.PENDING,
            OrderStatus.PAID,
          ]),
          currency: event.currency ?? "EUR",
          total: new Prisma.Decimal(event.priceMin?.toNumber() ?? 50),
          stripeSessionId: faker.string.ulid(),
        },
      })
    )
  );

  await prisma.cacheTag.createMany({
    data: [
      { tag: "events" },
      { tag: "events:featured" },
      { tag: "organizers" },
    ],
    skipDuplicates: true,
  });

  console.info(`Seeded ${events.length} events with organizers, venues, and tickets.`);
  console.info(`Users created: ${attendeeUsers.length + 1}`);
}

seed()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
