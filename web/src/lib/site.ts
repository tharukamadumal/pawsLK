// WatchMyPaws' own channels. Override with NEXT_PUBLIC_* env vars once the real accounts and app-store pages exist.
export const SITE = {
  facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || "https://www.facebook.com/watchmypaws",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "https://www.instagram.com/watchmypaws",
  // Empty until the apps are published; the download buttons then show "coming soon".
  androidApp: process.env.NEXT_PUBLIC_ANDROID_APP_URL || "",
  iosApp: process.env.NEXT_PUBLIC_IOS_APP_URL || "",
};
