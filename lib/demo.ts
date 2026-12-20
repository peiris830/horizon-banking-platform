// Throwaway demo accounts made by the "Try the demo" button.
export const DEMO_EMAIL_DOMAIN = "demo.horizon.invalid";
export const DEMO_LIFETIME_HOURS = 24;
export const DEMO_USERS_PER_HOUR = 60;

export const isDemoEmail = (email: string) => email.toLowerCase().endsWith(`@${DEMO_EMAIL_DOMAIN}`);
