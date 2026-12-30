import dayjs from "dayjs";

export default defineEventHandler(async (event) => {
  protectRoute(event);

  const { appid, channelid } = event.context.params as {
    appid: string;
    channelid: string;
  };

  const query = getQuery(event);

  const lastLogId = Number.parseInt(String(query.lastLogId), 10) || 0;
  const period = Number(query.period ?? 300);

  if (!Number.isFinite(period) || period <= 0) {
    throw createError({
      message: "The provided period is invalid",
      statusCode: 400,
    });
  }

  const channel = await prisma.channel.findFirst({
    where: {
      id: channelid,
      application_id: appid,
    },
  });

  if (!channel) {
    throw createError({
      message: "Channel not found",
      statusCode: 404,
    });
  }

  const now = dayjs();

  const logs = await prisma.log.findMany({
    where: {
      channel_id: channelid,
      created: {
        // Hide expired logs that the logs:cleanup task has not deleted yet
        gt: now.subtract(channel.expiration, "minutes").toDate(),
        // Without a last seen log, fall back to everything in the period
        ...(lastLogId ? {} : { gte: now.subtract(period, "seconds").toDate() }),
      },
      ...(lastLogId ? { id: { gt: lastLogId } } : {}),
    },
    take: 1200, // Same limit as the initial load
    orderBy: [{ created: "desc" }, { id: "desc" }],
  });

  return {
    logs: logs.map((log) => ({
      id: log.id,
      created: log.created,
      level: log.level,
      thread: log.thread,
      type: log.type,
      message: log.message,
      raw: log.raw,
    })),
  };
});
