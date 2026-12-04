import { navigate, refresh, usePlace } from "../router"

const router = {
  push: (href: string) => navigate(href),
  replace: (href: string) => navigate(href),
  refresh,
  back: () => navigate("/dashboard"),
  prefetch: () => {},
}

export const useRouter = () => router
export const usePathname = () => usePlace().path
export const useSearchParams = () => usePlace().query
