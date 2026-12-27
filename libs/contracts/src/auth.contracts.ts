/** Injection token for the ClientProxy that talks to the Auth microservice. */
export const AUTH_SERVICE = 'AUTH_SERVICE';

/** Message patterns the Auth microservice answers. Both sides import these. */
export const AuthPattern = {
  Ping: 'auth.ping',
  SignIn: 'auth.sign-in',
  VerifyToken: 'auth.verify-token',
} as const;

export type AuthPingResponse = {
  service: 'auth';
  /** Whether the service can reach the shared database. */
  database: 'up' | 'down';
};

export type SignInRequest = {
  email: string;
  password: string;
};

export type SignInResponse = {
  accessToken: string;
  expiresAt: string;
};

export type VerifyTokenRequest = {
  accessToken: string;
};

export type VerifyTokenResponse = {
  userId: string;
};
