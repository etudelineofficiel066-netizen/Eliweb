import { z } from "zod";
import { insertUserSchema, insertChampionshipSchema, insertInvitationSchema, users, championships, matches, updateMatchSchema } from "./schema";

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  forbidden: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  auth: {
    register: {
      method: "POST" as const,
      path: "/api/register" as const,
      input: insertUserSchema,
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    login: {
      method: "POST" as const,
      path: "/api/login" as const,
      input: z.object({
        username: z.string(),
        password: z.string(),
      }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: "POST" as const,
      path: "/api/logout" as const,
      responses: {
        200: z.void(),
      },
    },
    user: {
      method: "GET" as const,
      path: "/api/user" as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
  },
  championships: {
    list: {
      method: "GET" as const,
      path: "/api/championships" as const,
      responses: {
        200: z.array(z.custom<typeof championships.$inferSelect>()),
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/championships/:id" as const,
      responses: {
        200: z.custom<typeof championships.$inferSelect & { players: typeof users.$inferSelect[], matches: typeof matches.$inferSelect[] }>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/championships" as const,
      input: insertChampionshipSchema,
      responses: {
        201: z.custom<typeof championships.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    generateInvite: {
      method: "POST" as const,
      path: "/api/championships/:id/invite" as const,
      responses: {
        200: z.object({ link: z.string(), code: z.string() }), // Return invitation details
        403: errorSchemas.forbidden,
      },
    },
    joinByCode: {
      method: "POST" as const,
      path: "/api/championships/join/code" as const,
      input: z.object({ code: z.string() }),
      responses: {
        200: z.object({ message: z.string(), championshipId: z.number() }),
        400: z.object({ message: z.string() }), // Full, invalid, etc.
        404: errorSchemas.notFound,
      },
    },
  },
  matches: {
    update: {
      method: "PATCH" as const,
      path: "/api/matches/:id" as const,
      input: updateMatchSchema,
      responses: {
        200: z.custom<typeof matches.$inferSelect>(),
        403: errorSchemas.forbidden,
        404: errorSchemas.notFound,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url = url.replace(`:${key}`, String(value));
    });
  }
  return url;
}
