import { APIError, betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { Resend } from "resend";
import { db } from "./db.js";
import { env, isProd } from "./env.js";

const resend = new Resend(env.RESEND_API_KEY);
const FROM_ADDRESS = "Portfolio <onboarding@resend.dev>";

function verificationEmailHtml(url: string): string {
  return `
    <div style="font-family:ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;background:#060913;padding:40px 16px;color:#e2e8f0">
      <div style="max-width:520px;margin:0 auto;background:#0B1120;border:1px solid #1e293b;border-radius:16px;padding:32px">
        <h1 style="margin:0 0 12px;font-size:20px;color:#ffffff">Verify your admin email</h1>
        <p style="margin:0 0 24px;line-height:1.6;color:#94a3b8">
          Confirm this address to activate access to the portfolio admin dashboard.
          This link expires in one hour.
        </p>
        <a href="${url}" style="display:inline-block;background:#06B6D4;color:#04121a;font-weight:600;text-decoration:none;padding:12px 24px;border-radius:10px">
          Verify email
        </a>
        <p style="margin:24px 0 0;font-size:12px;line-height:1.6;color:#64748b">
          If you did not request this, you can safely ignore this email.
        </p>
      </div>
    </div>
  `;
}

export const auth = betterAuth({
  database: mongodbAdapter(db),
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  trustedOrigins: [env.CLIENT_URL],

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
  },

  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      const verificationUrl = new URL(url);
      verificationUrl.searchParams.set(
        "callbackURL",
        `${env.CLIENT_URL}/admin/login?verified=true`,
      );

      const { error } = await resend.emails.send({
        from: FROM_ADDRESS,
        to: user.email,
        subject: "Verify your portfolio admin email",
        html: verificationEmailHtml(verificationUrl.toString()),
      });

      if (error) {
        throw new APIError("INTERNAL_SERVER_ERROR", {
          message: "Failed to send verification email. Please try again.",
        });
      }
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Hard whitelist: nobody but the configured admin may ever be created.
          if (user.email.toLowerCase() !== env.ADMIN_EMAIL) {
            throw new APIError("FORBIDDEN", {
              message: "Registration is restricted to the site administrator.",
            });
          }
        },
      },
    },
  },

  advanced: {
    defaultCookieAttributes: {
      httpOnly: true,
      sameSite: isProd ? "none" : "lax",
      secure: isProd,
    },
  },
});

export type Auth = typeof auth;
