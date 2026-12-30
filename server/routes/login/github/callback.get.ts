import { OAuth2RequestError } from "arctic";
import { generateIdFromEntropySize } from "lucia";

interface GitHubUser {
  id: string;
  login: string;
}

if (!process.env.GH_ALLOWED_ORGS && !process.env.GITHUB_ALLOWED_USERS) {
  throw new Error(
    "GH_ALLOWED_ORGS or GITHUB_ALLOWED_USERS must be provided in the environment",
  );
}

const GH_ALLOWED_ORGS = process.env.GH_ALLOWED_ORGS?.split(",") ?? [];
const GITHUB_ALLOWED_USERS = process.env.GITHUB_ALLOWED_USERS?.split(",") ?? [];

const fetchOrgLogins = async (url: string, accessToken: string) => {
  const response = await fetch(`${url}?per_page=100`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    console.error(`Failed to fetch GitHub orgs: ${response.status}`);
    return [];
  }

  const orgs: { login: string }[] = await response.json();

  return orgs.map((org) => org.login);
};

export default defineEventHandler(async (event) => {
  const query = getQuery(event);

  const code = query.code?.toString() ?? null;
  const state = query.state?.toString() ?? null;

  const storedState = getCookie(event, "github_oauth_state") ?? null;

  if (!code || !state || !storedState || state !== storedState) {
    throw createError({
      status: 400,
    });
  }

  try {
    const tokens = await github.validateAuthorizationCode(code);
    const accessToken = tokens.accessToken();

    const githubUserResponse = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    const githubUser: GitHubUser = await githubUserResponse.json();

    /**
     * Check if the user is in the allowed orgs or users
     * If allowed orgs are provided, the allowed users are ignored
     * If no allowed orgs are provided, the allowed users are used
     * If no allowed orgs or users are provided, all users are allowed
     */

    if (GH_ALLOWED_ORGS.length > 0) {
      // /user/orgs includes private memberships, but can leave out orgs that
      // restrict OAuth apps, so check the public memberships as well
      const userOrgs = (
        await Promise.all([
          fetchOrgLogins("https://api.github.com/user/orgs", accessToken),
          fetchOrgLogins(
            `https://api.github.com/users/${githubUser.login}/orgs`,
            accessToken,
          ),
        ])
      ).flat();

      if (!userOrgs.some((org) => GH_ALLOWED_ORGS.includes(org))) {
        throw createError({
          status: 403,
          statusMessage: "User is not authorized to access this platform",
        });
      }

      // User is in an allowed org
    } else if (GITHUB_ALLOWED_USERS.length > 0) {
      const allowedUsers = GITHUB_ALLOWED_USERS;

      if (!allowedUsers.includes(githubUser.login)) {
        throw createError({
          status: 403,
          statusMessage: "User is not authorized to access this platform",
        });
      }

      // User is in allowed users
    } else {
      // All users are allowed
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        github_id: parseInt(githubUser.id),
      },
    });

    if (existingUser) {
      const { id } = existingUser;

      const session = await lucia.createSession(id, {});

      appendHeader(
        event,
        "Set-Cookie",
        lucia.createSessionCookie(session.id).serialize(),
      );

      return sendRedirect(event, "/");
    }

    const userId = generateIdFromEntropySize(10); // 16 characters long

    await prisma.user.create({
      data: {
        id: userId,
        github_id: parseInt(githubUser.id),
        username: githubUser.login,
      },
    });

    const session = await lucia.createSession(userId, {});

    appendHeader(
      event,
      "Set-Cookie",
      lucia.createSessionCookie(session.id).serialize(),
    );
    return sendRedirect(event, "/");
  } catch (e) {
    // Errors created above (e.g. the 403s) already have the right status
    if (isError(e)) {
      throw e;
    }

    // the specific error message depends on the provider
    if (e instanceof OAuth2RequestError) {
      // invalid code
      throw createError({
        status: 400,
      });
    }

    throw createError({
      message: "An error occurred",
      cause: e,
      status: 500,
    });
  }
});
