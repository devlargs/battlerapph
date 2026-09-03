export const env = {
  httpUrl: import.meta.env.NEXT_PUBLIC_HTTP_URL as string | undefined,
  graphqlUrl: import.meta.env.NEXT_PUBLIC_API_URL as string | undefined,
  googleClientId: import.meta.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID as
    | string
    | undefined,
  googleAnalyticsId: import.meta.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID as
    | string
    | undefined,
  recaptchaSiteKey: import.meta.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY as
    | string
    | undefined,
}
