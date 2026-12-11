export type NotificationPreferences = {
  product_updates: boolean;
  service_updates: boolean;
  promotions: boolean;
};

export type UserProfile = {
  id: string;
  display_name: string;
  role: "user" | "admin";
  notification_preferences: NotificationPreferences;
};

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  product_updates: true,
  service_updates: true,
  promotions: false,
};

export function isStrongPassword(password: string) {
  return (
    password.length >= 12 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}
