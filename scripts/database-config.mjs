// Which database to use. DATABASE_URL and DATABASE_AUTH_TOKEN win: they point at one fixed database.
// The Vercel Turso integration's TURSO_* variables are a fallback only, because it creates a new
// database for every deployment, so data written there is gone after the next deploy.

/**
 * @param {Record<string, string | undefined>} env
 * @returns {{ url: string, authToken: string | undefined }}
 */
export function databaseConfig(env = process.env) {
  if (env.DATABASE_URL) {
    return { url: env.DATABASE_URL, authToken: env.DATABASE_AUTH_TOKEN };
  }
  return {
    url: env.TURSO_DATABASE_URL ?? "file:.data/dev.db",
    authToken: env.TURSO_AUTH_TOKEN,
  };
}
