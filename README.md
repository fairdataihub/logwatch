# Logwatch

Look at the [Nuxt 3 documentation](https://nuxt.com/docs/getting-started/introduction) to learn more. You will need a postgres database to run this application.

## Setup

This project uses [mise](https://mise.jdx.dev/getting-started.html) to manage Node.js and pnpm. With mise installed and [activated in your shell](https://mise.jdx.dev/getting-started.html#activate-mise), run:

```bash
mise trust
mise install
mise run setup
```

This installs the pinned tool versions and the dependencies, and generates the Prisma client.

Copy `.env.example` to `.env` and fill in the values.

## Development Server

Start the development server on `http://localhost:3000`:

```bash
pnpm dev
```

## Production

Build the application for production:

```bash
pnpm build
```

Locally preview production build:

```bash
pnpm preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.
