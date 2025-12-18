"use client";

import type { WalletName } from "@solana/wallet-adapter-base";
import React, { useEffect, useState } from "react";
import { Button } from "./Button";
import { WalletIcon } from "./WalletIcon";
import useMounted from "@/hooks/use-mounted";
import { cn } from "@/lib/cn";

type Props = React.ComponentProps<typeof Button> & {
  walletIcon?: string;
  walletName?: WalletName;
  isPrimaryBg?: boolean;
};

export function BaseWalletConnectionButton({
  walletIcon,
  walletName,
  isPrimaryBg,
  ...props
}: Props) {
  const mounted = useMounted();
  return (
    <Button
      {...props}
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-input shadow-sm",
        isPrimaryBg
          ? "bg-primary text-primary-foreground hover:brightness-110 hover:bg-primary"
          : "bg-secondary hover:bg-accent hover:text-accent-foreground"
      )}
      startIcon={
        mounted && walletIcon && walletName ? (
          <WalletIcon
            wallet={{ adapter: { icon: walletIcon, name: walletName } }}
          />
        ) : undefined
      }
    />
  );
}
