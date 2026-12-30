export default defineTask({
  meta: {
    name: "logs:cleanup",
    description: "Delete logs past their channel's expiration",
  },
  async run() {
    // Prisma stores DateTime as a UTC timestamp without a timezone.
    // Channel expiration is in minutes.
    const deleted = await prisma.$executeRaw`
      DELETE FROM "Log" l
      USING "Channel" c
      WHERE l.channel_id = c.id
        AND l.created <= (now() AT TIME ZONE 'UTC') - c.expiration * interval '1 minute'
    `;

    return { result: { deleted } };
  },
});
