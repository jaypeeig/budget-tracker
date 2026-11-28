import { pathToFileURL } from "node:url";

// Makes the account with a given email an approved admin.
// Usage: node scripts/promote-admin.mjs [email]
// Falls back to ADMIN_EMAIL, and does nothing when neither is set. Runs in the production build
// (see vercel-build) because the database credentials only exist in Vercel.
import { createClient } from "@libsql/client";

/**
 * @param {import("@libsql/client").Client} client
 * @param {string} email
 * @returns {Promise<boolean>} true when an account with that email exists
 */
export async function promoteAdmin(client, email) {
  const result = await client.execute({
    sql: "UPDATE user SET role = 'admin', status = 'approved', updated_at = ? WHERE lower(email) = lower(?)",
    args: [Date.now(), email.trim()],
  });
  return result.rowsAffected > 0;
}

async function main() {
  const email = process.argv[2] ?? process.env.ADMIN_EMAIL;
  if (!email) {
    console.log("ADMIN_EMAIL is not set; skipping admin promotion");
    return;
  }
  const client = createClient({
    url: process.env.TURSO_DATABASE_URL ?? "file:.data/dev.db",
    authToken: process.env.TURSO_AUTH_TOKEN,
  });
  try {
    const found = await promoteAdmin(client, email);
    console.log(
      found
        ? `${email} is now an approved admin`
        : `No account for ${email} yet. Register it first, then redeploy.`,
    );
  } finally {
    client.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
