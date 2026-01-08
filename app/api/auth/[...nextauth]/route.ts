import NextAuth, { Account, NextAuthOptions, Profile, User } from "next-auth";
import KeycloakProvider from "next-auth/providers/keycloak";
import { JWT } from "next-auth/jwt";
import { KeycloakProfile, UserRegistrationData } from "@/types/user";

const refreshAccessToken = async (token: JWT): Promise<JWT> => {
  try {
    // Keycloak token endpoint requires /realms/{realm}/protocol/openid-connect/token
    const url = `${process.env.KEYCLOAK_URL}/realms/${process.env.KEYCLOAK_REALM}/protocol/openid-connect/token`;

    console.log("Attempting token refresh at:", url);

    const params = new URLSearchParams({
      grant_type: "refresh_token",
      client_id: process.env.KEYCLOAK_CLIENT_ID!,
      client_secret: process.env.KEYCLOAK_CLIENT_SECRET!,
      refresh_token: token.refreshToken!,
    });

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
    });

    const refreshed = await res.json();

    if (!res.ok) {
      console.error("Token refresh failed:", res.status, refreshed);

      // Handle specific refresh token errors
      if (
        refreshed.error === "invalid_grant" ||
        refreshed.error_description?.includes("not active") ||
        refreshed.error_description?.includes("expired")
      ) {
        console.warn(
          "Refresh token expired or invalid. User needs to re-authenticate."
        );
        // Return token with error flag to trigger sign-out
        return {
          ...token,
          error: "RefreshTokenExpired",
          accessToken: undefined,
          refreshToken: undefined,
        };
      }

      throw refreshed;
    }

    console.log("Token refreshed successfully");

    return {
      ...token,
      accessToken: refreshed.access_token,
      refreshToken: refreshed.refresh_token ?? token.refreshToken,
      accessTokenExpires: Date.now() + refreshed.expires_in * 1000,
      error: undefined, // Clear any previous errors
    };
  } catch (error) {
    console.error("Refresh access token error", error);
    return { ...token, error: "RefreshAccessTokenError" };
  }
};

export const authOptions: NextAuthOptions = {
  providers: [
    KeycloakProvider({
      clientId: process.env.KEYCLOAK_CLIENT_ID!,
      clientSecret: process.env.KEYCLOAK_CLIENT_SECRET!,
      issuer: `${process.env.KEYCLOAK_URL}/realms/${process.env.KEYCLOAK_REALM}`,
      checks: ["pkce", "state"],
      authorization: { params: { prompt: "login" } },
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET!,
  callbacks: {
    async signIn({ user, account, profile }) {
      // This runs after successful Keycloak authentication
      if (account?.provider === "keycloak" && profile) {
        try {
          const keycloakProfile = profile as KeycloakProfile;

          const userData: UserRegistrationData = {
            username: keycloakProfile.preferred_username,
            email: keycloakProfile.email,
            firstName: keycloakProfile.given_name,
            lastName: keycloakProfile.family_name,
            userType: keycloakProfile.user_type,
          };

          console.log(
            "Keycloak Auth Success - Sending data to backend:",
            userData
          );

          const apiBaseUrl = process.env.NEXT_PUBLIC_SPRING_API_BASE_URL;

          if (!apiBaseUrl) {
            console.warn(
              "Backend API URL not configured. Skipping user registration."
            );
            return true; // Allow sign-in to proceed
          }

          // Call your backend API to register/update user (idempotent)
          const response = await fetch(`${apiBaseUrl}/auth/register`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${account.access_token}`,
            },
            body: JSON.stringify(userData),
          });

          if (!response.ok) {
            const errorText = await response.text();
            // If backend reports duplicate/non-unique user, treat as success
            if (
              errorText.includes("unique result") ||
              errorText.toLowerCase().includes("duplicate") ||
              errorText.toLowerCase().includes("already exists")
            ) {
              console.warn(
                "User already exists; proceeding with sign-in. Message:",
                errorText
              );
            } else {
              console.error("User creation failed:", errorText);
              // Optionally block sign-in on fatal registration errors
              // return false;
            }
          } else {
            const result = await response.json();
            console.log("User registered successfully:", result);
          }
        } catch (error) {
          console.error("Error during user registration:", error);
          console.log("Continuing with sign-in despite registration error...");
          // return false; // Uncomment to block sign-in on error
        }
      }
      return true; // Allow sign-in to proceed
    },

    async jwt({ token, account, user, profile }) {
      if (account && user) {
        const keycloakProfile = profile as KeycloakProfile;
        return {
          ...token,
          accessToken: account.access_token,
          refreshToken: account.refresh_token,
          idToken: account.id_token,
          accessTokenExpires: account.expires_at
            ? account.expires_at * 1000
            : Date.now() + 60 * 60 * 1000,
          user_type: keycloakProfile?.user_type,
          family_name: keycloakProfile?.family_name,
          given_name: keycloakProfile?.given_name,
          preferred_username: keycloakProfile?.preferred_username,
        };
      }

      // ✅ Refresh BEFORE expiry
      if (
        token.accessTokenExpires &&
        Date.now() < token.accessTokenExpires - 60_000
      ) {
        return token;
      }

      // 🔁 Refresh token
      return refreshAccessToken(token);
    },

    async session({ session, token }) {
      session.accessToken = token.accessToken;
      session.error = token.error;
      session.user_type = token.user_type;
      session.preferred_username = token.preferred_username;

      // Force sign-out if refresh token expired
      if (token.error === "RefreshTokenExpired") {
        console.warn("Session expired due to invalid refresh token");
        session.error = "RefreshTokenExpired";
      }

      return session;
    },
  },
  pages: {
    signIn: "/signin", // custom login page
  },
};
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
