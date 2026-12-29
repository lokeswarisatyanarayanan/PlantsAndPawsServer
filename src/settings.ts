import { z } from 'zod';

const highestPort = 65535;

const settingsSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(highestPort).default(3000),
});

export function readSettings(environment: NodeJS.ProcessEnv) {
  const check = settingsSchema.safeParse(environment);

  if (!check.success) {
    throw new Error(`The settings need fixing:\n${z.prettifyError(check.error)}`);
  }

  return { port: check.data.PORT };
}
