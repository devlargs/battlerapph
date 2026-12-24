export const env = {
  googleAnalyticsId: import.meta.env.VITE_GOOGLE_ANALYTICS_ID as
    | string
    | undefined,
  recaptchaSiteKey: import.meta.env.VITE_RECAPTCHA_SITE_KEY as
    | string
    | undefined,
}
