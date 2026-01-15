import { createClient, type RedisClientType } from "redis";

let redisClient: RedisClientType | undefined;

export async function getRedisClient(): Promise<RedisClientType> {
  if (redisClient) return redisClient;

  redisClient = createClient();
  redisClient.on("error", (error) => console.log("Redis Client Error:", error));
  await redisClient.connect();

  return redisClient;
}

export async function closeRedisClient(): Promise<void> {
  if (redisClient) {
    await redisClient.quit();
    redisClient = undefined;
  }
}
