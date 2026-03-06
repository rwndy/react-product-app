import Cookies from "js-cookie";

const IS_PROD = import.meta.env.PROD;

const COOKIE_OPTIONS: Cookies.CookieAttributes = {
  secure: IS_PROD,        
  sameSite: "Strict",
  path: "/",
};

const KEYS = {
  ACCESS_TOKEN: "access_token",
  REFRESH_TOKEN: "refresh_token",
} as const;

export const cookieStorage = {
  setTokens(accessToken: string, refreshToken: string) {
    Cookies.set(KEYS.ACCESS_TOKEN, accessToken, {
      ...COOKIE_OPTIONS,
      expires: 1 / 24,
    });
    Cookies.set(KEYS.REFRESH_TOKEN, refreshToken, {
      ...COOKIE_OPTIONS,
      expires: 7,
    });
  },

  getAccessToken(): string | undefined {
    return Cookies.get(KEYS.ACCESS_TOKEN);
  },

  getRefreshToken(): string | undefined {
    return Cookies.get(KEYS.REFRESH_TOKEN);
  },
  clearTokens() {
    Cookies.remove(KEYS.ACCESS_TOKEN, { path: "/" });
    Cookies.remove(KEYS.REFRESH_TOKEN, { path: "/" });
  },

  hasTokens(): boolean {
    return Boolean(this.getAccessToken() && this.getRefreshToken());
  },
};
