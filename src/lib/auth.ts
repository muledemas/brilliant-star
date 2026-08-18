import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "@/lib/db";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    // No public sign-up flow in this app — accounts are provisioned by the
    // seed script only, so there is no self-service password reset either.
  },
  //added later
    trustedOrigins: ["http://localhost:3000", "http://localhost:3001"],
  user: {
    additionalFields: {
      // `input: false` means these can never be set or changed through the
      // public sign-up / update-user API, only via a direct database write
      // (the seed script). This prevents a user from signing up as, or
      // promoting themselves to, a center_manager for an arbitrary center.
      role: {
        type: "string",
        required: true,
        defaultValue: "parent",
        input: false,
      },
      centerId: {
        type: "string",
        required: false,
        input: false,
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
  },
});

export type AppRole = "parent" | "center_manager";

export interface SessionUser {
  id: string;
  role: AppRole;
  centerId: string | null;
}
