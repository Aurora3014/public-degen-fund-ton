/* eslint-disable react/jsx-no-undef */
import { Inter } from "next/font/google";
import "./globals.css";

import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "next-themes";
import NextTopLoader from "nextjs-toploader";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import SolanaProvider from "@/providers/solana-provider";
import { SideBar } from "@/components/sidebar";
import { getAllLatestTrades } from "@/lib/data/trade";
import { getJwt } from "@/lib/auth";
import { getWalletFromJwt } from "@/lib/auth/utils";
import { safeCall } from "@/lib/utils/shared";
import { getUser } from "@/lib/data/user";
import { AuthProvider } from "@/providers/auth-provider-x";
import { Metadata } from "next";
import Head from "next/head";
import zipy from "zipyai";
import dynamicLoader from "next/dynamic";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/react";
import { GoogleAnalytics } from "@next/third-parties/google";
import { TonConnectButton, TonConnectUIProvider } from "@/components/tonconnect/src/index";
const RealtimeProvider = dynamicLoader(
  () => import("@/providers/realtime-provider"),
  {
    ssr: false,
  }
);

export const dynamic = "force-dynamic";
const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Degen Fund",
  description:
    "A new way of fair launch that's ready for trading right away, no need to seed liquidity",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const initialTrades = await getAllLatestTrades();

  const jwt = await getJwt();
  const jwtWallet = getWalletFromJwt(jwt);
  const user = await safeCall(getUser, jwtWallet);
  zipy.init("9f8e7b84");
  
  return (
    <html lang="en" suppressHydrationWarning>
        <body className={inter.className}>
          <GoogleAnalytics gaId="G-4XFHPRL18H" />
            <ThemeProvider
              attribute="class"
              defaultTheme="dark"
              enableSystem
              disableTransitionOnChange
            >
              <RealtimeProvider>
                <NextTopLoader color="#0098ea" showSpinner={false} />
                <TonConnectUIProvider
          manifestUrl="https://raw.githubusercontent.com/Aurora3014/manifest/main/tonconnect-game.json"
          walletsListConfiguration={{
            includeWallets: [
              {
                appName: "safepalwallet",
                name: "SafePal",
                imageUrl: "https://s.pvcliping.com/web/public_image/SafePal_x288.png",
                tondns: "",
                aboutUrl: "https://www.safepal.com",
                universalLink: "https://link.safepal.io/ton-connect",
                jsBridgeKey: "safepalwallet",
                bridgeUrl: "https://ton-bridge.safepal.com/tonbridge/v1/bridge",
                platforms: ["ios", "android", "chrome", "firefox"]
              },
              {
                appName: "tonwallet",
                name: "TON Wallet",
                imageUrl: "https://wallet.ton.org/assets/ui/qr-logo.png",
                aboutUrl: "https://chrome.google.com/webstore/detail/ton-wallet/nphplpgoakhhjchkkhmiggakijnkhfnd",
                universalLink: "https://wallet.ton.org/ton-connect",
                jsBridgeKey: "tonwallet",
                bridgeUrl: "https://bridge.tonapi.io/bridge",
                platforms: ["chrome", "android"]
              }
            ]
          }}
          actionsConfiguration={{
              twaReturnUrl: 'https://t.me/DemoDappWithTonConnectBot/demo'
          }}
      >
                <SideBar>
                  <header className=" absolute bg-card flex flex-col-reverse gap-4 md:gap-0 md:flex-row px-[1rem] justify-between items-center pt-3 pb-2 z-1 border-b border-[#262626] w-full md:w-[calc(100%-72px)]">
                    <Navbar tradeTokenDtos={initialTrades} />
                    <div className="gap-2 justify-end w-full md:w-auto flex pb-1">
                      <TonConnectButton />
                    </div>
                  </header>
                  <div className="mt-28 md:my-28 flex flex-col min-h-screen max-w-[1390px] w-full mx-auto md:px-4 ">
                    {children}
                      </div>
                    {/* <Footer /> */}
                </SideBar>
        </TonConnectUIProvider>
                   <Toaster />
              </RealtimeProvider>
            </ThemeProvider>
          <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}

(BigInt.prototype as any).toJSON = function () {
  return this.toString();
};
