import { drizzle } from "drizzle-orm/node-postgres";
import { getConfig } from "../get-config";

let db: ReturnType<typeof drizzle> | undefined;

export async function getDatabase() {
  if (!db) {
    const config = getConfig();
    const connectionString = `postgresql://${config.postgresUser}:${config.postgresPassword}@${config.postgresHost}:${config.postgresPort}/${config.postgresDb}`;

    db = drizzle(connectionString);
  }

  return db;
}
