import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";

// One shared MongoClient (cached on globalThis for serverless reuse).
const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/bechedaw";
if (!globalThis.__bechedawMongoClient) {
  globalThis.__bechedawMongoClient = new MongoClient(uri, { maxPoolSize: 10 });
}
export const client = globalThis.__bechedawMongoClient;
export const db = client.db(process.env.MONGODB_DB || "bechedaw");

export async function ensureMongoConnected() {
  try { await db.admin().ping(); } catch { await client.connect().catch(() => {}); }
}

export const auth = betterAuth({
  appName: "Bechedaw.com",
  secret: process.env.BETTER_AUTH_SECRET || "dev-only-change-me-secret-32chars-min",
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  database: mongodbAdapter(db),
  emailAndPassword: { enabled: true, minPasswordLength: 6, requireEmailVerification: false },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      mapProfileToUser: () => ({ role: "user" }),
    },
  },
  plugins: [jwt()],
  // NOTE: no cookieCache — role/sellerStatus changes must apply immediately.
  user: {
    additionalFields: {
      role: {
        type: ["user", "seller", "admin"],
        required: true,
        defaultValue: "user",
        input: true, // signup may pick Buy (user) or Sell (seller); admin blocked below
      },
      sellerStatus: {
        type: ["pending", "approved", "rejected"],
        required: false,
        defaultValue: "approved",
        input: false, // security: clients can never set their own seller status
      },
      phone: { type: "string", required: false, input: true },
      address: { type: "string", required: false, input: true },
      businessName: { type: "string", required: false, input: true },
      businessDescription: { type: "string", required: false, input: true },
      isBanned: { type: "boolean", required: false, defaultValue: false, input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (user.role === "admin") throw new Error("Admin role cannot be self-registered");
          if (!["user", "seller"].includes(user.role)) user.role = "user";
          // Sell signup => pending seller; Buy signup => active buyer immediately
          user.sellerStatus = user.role === "seller" ? "pending" : "approved";
          return { data: user };
        },
      },
    },
  },
});
