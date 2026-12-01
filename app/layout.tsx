import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { getCurrentUser } from "@/lib/session";
import { AuthStatus } from "@/components/AuthStatus";
import { BrandMarkSvg } from "@/components/BrandMark";
import { countUnread } from "@/lib/domain/notifications";
import { countOpenErrors } from "@/lib/domain/errorLogs";
import { getSiteSettings } from "@/lib/domain/siteSettings";
import { getBaseUrl } from "@/lib/auth/providers";
import { DEFAULT_SERVICE_NAME } from "@/lib/seo";
import { KakaoChannelButton } from "@/components/KakaoChannelButton";
import { NotificationsButton } from "@/components/NotificationsButton";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** Accepts the bare code or the whole `<meta name="google-site-verification" content="...">` tag. */
function googleVerificationCode(value: string | null): string | undefined {
  if (!value) return undefined;
  const fromTag = value.match(/content\s*=\s*["']([^"']+)["']/i);
  return (fromTag ? fromTag[1] : value).trim() || undefined;
}

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteSettings();
  const google = googleVerificationCode(site.googleSiteVerification);
  const title = site.siteTitle ?? DEFAULT_SERVICE_NAME;
  const description = site.siteDescription ?? undefined;
  return {
    metadataBase: new URL(getBaseUrl()),
    title,
    description,
    applicationName: site.serviceName ?? DEFAULT_SERVICE_NAME,
    // Link previews (KakaoTalk, social); pages override title/url/image.
    openGraph: { type: "website", locale: "ko_KR", siteName: site.serviceName ?? DEFAULT_SERVICE_NAME, title, description },
    // Google Search Console ownership check (admin: 사이트 정보 → 구글 서치콘솔 확인 코드).
    ...(google ? { verification: { google } } : {}),
  };
}

// Tints the phone browser's address bar / status bar to match the header.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const currentUser = await getCurrentUser();
  const unreadCount = currentUser ? await countUnread(currentUser.id) : 0;
  const openErrorCount = currentUser?.role === "admin" ? await countOpenErrors() : 0;
  const site = await getSiteSettings();

  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-zinc-50 dark:bg-black">
        <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-3">
            {/* One row on every phone: tighter gaps below sm, and the links
                scroll sideways instead of pushing 로그인 onto a second line. */}
            <nav className="scrollbar-none flex min-w-0 items-center gap-3 overflow-x-auto whitespace-nowrap text-sm font-medium sm:gap-4">
              <Link href="/" aria-label="올인픽 홈" className="flex shrink-0 items-center gap-1.5 font-semibold text-zinc-900 dark:text-zinc-50">
                <span className="h-6 w-6 shrink-0 overflow-hidden rounded-md">
                  <BrandMarkSvg />
                </span>
                {/* Logo only on the narrowest phones (iPhone SE size), so every link fits. */}
                <span className="hidden min-[360px]:inline">올인픽</span>
              </Link>
              <Link href="/search" className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
                검색
              </Link>
              <Link href="/my" className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
                내 관심상품
              </Link>
              <Link href="/guide" className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
                가이드
              </Link>
              {currentUser?.role === "admin" && (
                <Link href="/admin" className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
                  관리자
                  {openErrorCount > 0 && (
                    <span
                      title={`미처리 오류 ${openErrorCount}건`}
                      className="ml-1 rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-white"
                    >
                      {openErrorCount > 99 ? "99+" : openErrorCount}
                    </span>
                  )}
                </Link>
              )}
            </nav>
            <div className="flex shrink-0 items-center gap-1">
              {currentUser && <NotificationsButton unreadCount={unreadCount} />}
              <AuthStatus currentUser={currentUser} />
            </div>
          </div>
        </header>
        <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-6">{children}</main>
        <footer className="border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto flex max-w-4xl flex-col gap-2 break-keep px-4 py-6 text-xs leading-relaxed text-zinc-500">
            <KakaoChannelButton url={site.kakaoChannelUrl} label={site.kakaoChannelButtonLabel} size="sm" />
            {site.priceDisclaimer && <p className="whitespace-pre-line">{site.priceDisclaimer}</p>}
            {site.footerNotice && <p className="whitespace-pre-line">{site.footerNotice}</p>}
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              <Link href="/privacy" className="font-semibold text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100">
                개인정보 처리방침
              </Link>
              <Link href="/guide" className="hover:text-zinc-900 dark:hover:text-zinc-100">
                이용 가이드
              </Link>
              {site.contactEmail && (
                <a href={`mailto:${site.contactEmail}`} className="hover:text-zinc-900 dark:hover:text-zinc-100">
                  문의: {site.contactEmail}
                </a>
              )}
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
