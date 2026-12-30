import dayjs from "dayjs";

export default defineEventHandler(async (event) => {
  protectRoute(event);

  const { appid, channelid } = event.context.params as {
    appid: string;
    channelid: string;
  };

  const query = getQuery(event);

  const period = Number(query.period ?? 300);

  if (!Number.isFinite(period) || period <= 0) {
    throw createError({
      message: "The provided period is invalid",
      statusCode: 400,
    });
  }

  const channel = await prisma.channel.findFirst({
    include: {
      application: true,
    },
    where: {
      id: channelid,
      application_id: appid,
    },
  });

  const now = dayjs();
  const startTime = now.subtract(period, "seconds");

  if (!channel) {
    throw createError({
      message: "Channel not found",
      statusCode: 404,
    });
  }

  // Hide expired logs that the logs:cleanup task has not deleted yet
  const { expiration } = channel; // in mins
  const expirationTime = now.subtract(expiration, "minutes");

  const logs = await prisma.log.findMany({
    where: {
      channel: {
        id: channelid,
      },
      created: {
        gt: expirationTime.toDate(),
        gte: startTime.toDate(),
        lte: now.toDate(),
      },
    },
    take: 1200, // Enforce a limit of 1200 logs for performance reasons
    orderBy: [{ created: "desc" }, { id: "desc" }],
  });

  return {
    channel: {
      id: channel.id,
      name: channel.name,
      description: channel.description,
      expiration: channel.expiration,
    },
    application: {
      id: channel.application.id,
      name: channel.application.name,
    },
    logs: logs.map((log) => ({
      id: log.id,
      type: log.type,
      thread: log.thread,
      level: log.level,
      message: log.message,
      raw: log.raw,
      created: log.created,
    })),
  };
});
