import { Role } from "@prisma/client";

export interface RequestUser {
  userProfileId: string;
  supabaseUserId: string;
  email: string;
  role: Role;
  organizationId: string | null;
}

declare module "express" {
  interface Request {
    user?: RequestUser;
  }
}
