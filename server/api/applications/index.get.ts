export default defineEventHandler(async (event) => {
  protectRoute(event);

  // Get the user's applications
  const applications = await prisma.application.findMany({
    select: {
      id: true,
      name: true,
      description: true,
      channels: true,
    },
    // Applications are shared: every signed-in user can see all of them
  });

  return applications || [];
});
