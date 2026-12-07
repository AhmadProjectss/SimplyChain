import { cacheLife as nextCacheLife } from "next/cache";

/**
 * Next's cacheLife, except in the weekly data job (scripts/weekly-data.ts), which runs the same code
 * outside Next, where there is no cache to configure and Next's version throws.
 */
export const cacheLife = ((...args: Parameters<typeof nextCacheLife>) => {
  if (process.env.SIMPLYCHAIN_JOB) return;
  return nextCacheLife(...args);
}) as typeof nextCacheLife;
