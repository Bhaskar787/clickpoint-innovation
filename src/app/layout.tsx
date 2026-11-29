import type { Metadata } from "next";
import { ThemeProvider, SiteDataProvider } from "@/components/common/theme-provider";
import { ChatbotWidget } from "@/components/common/chatbot-widget";
import { Toaster } from "sonner";
import { getChatbotServerData, getLandingPageData } from "@/server/actions/landing";
import TopLoader from "@/components/common/top-loader";
import { WelcomeIntro, WELCOME_INTRO_HEAD_SCRIPT } from "@/components/common/welcome-intro";
import { InteractionLayer } from "@/components/common/interaction-layer";
import "./globals.css";

// Switzer is loaded from Fontshare's own servers (see <head>). Its ITF Free Font License allows
// self-hosting for our own site but forbids making the font files available through a public
// repository, so the files are deliberately not committed here.
const FONTSHARE_CSS = "https://api.fontshare.com/v2/css?f[]=switzer@1,2&display=swap";

export async function generateMetadata(): Promise<Metadata> {
  const landingData = await getLandingPageData();
  const favicon = landingData?.systemSettings?.faviconUrl || "/images/fav3.png";
  const siteName =
    landingData?.systemSettings?.siteName ||
    landingData?.navbar?.logo?.brandName ||
    "Clickpoint Innovation";

  return {
    title: `${siteName} | AI-First Digital Partner`,
    description:
      "Clickpoint Innovation builds AI-focused digital products that enhance productivity and profitability for global brands.",
    icons: {
      icon: favicon,
      shortcut: favicon,
      apple: favicon,
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [chatbotData, landingData] = await Promise.all([
    getChatbotServerData(),
    getLandingPageData(),
  ]);

  const faviconUrl = landingData?.systemSettings?.faviconUrl || "/images/fav3.png";

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href={faviconUrl} />
        <link rel="shortcut icon" href={faviconUrl} />
        <link rel="apple-touch-icon" href={faviconUrl} />
        <script dangerouslySetInnerHTML={{ __html: WELCOME_INTRO_HEAD_SCRIPT }} />
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="" />
        <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href={FONTSHARE_CSS} />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('clickpoint_theme');
                  if (saved === 'dark') {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="font-sans antialiased">
        <WelcomeIntro />
        <TopLoader />
        <SiteDataProvider
          navbar={landingData?.navbar}
          footer={landingData?.footer || landingData?.footerData}
          cta={landingData?.ctaBanner}
          chatbot={chatbotData}
          settings={landingData?.systemSettings}
        >
          <ThemeProvider>
            {children}
            <ChatbotWidget initialData={chatbotData} />
            <InteractionLayer />
            <Toaster position="top-right" richColors closeButton duration={4000} />
          </ThemeProvider>
        </SiteDataProvider>
      </body>
    </html>
  );
}
