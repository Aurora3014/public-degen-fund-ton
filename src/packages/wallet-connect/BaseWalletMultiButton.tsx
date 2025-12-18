import { useWalletMultiButton } from "@solana/wallet-adapter-base-ui";
import { useEffect, useMemo, useState } from "react";
import { BaseWalletConnectionButton } from "./BaseWalletConnectionButton";
import type { ButtonProps } from "./Button";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { WalletModal } from "./WalletModal";
import useAuthStore from "@/store/use-auth-store";
import EditProfile from "@/components/edit-profile";
import { getUserPfp } from "@/lib/utils/shared";
import Link from "next/link";
import { useTonConnectModal } from "@/components/tonconnect/src/index";

type Props = ButtonProps & {
  labels: Omit<
    {
      [TButtonState in ReturnType<
        typeof useWalletMultiButton
      >["buttonState"]]: string;
    },
    "connected" | "disconnecting"
  > & {
    "copy-address": string;
    copied: string;
    "change-wallet": string;
    disconnect: string;
    profile: string;
  };
};

export function BaseWalletMultiButton({ children, labels, ...props }: Props) {
  const { user, setUser, isSigning } = useAuthStore();
  const {state, open, close} = useTonConnectModal();
  let walletModalOpen : boolean;
  const setWalletModalOpen = (flag:boolean) => {if(flag)open(); else close();}
  useEffect(() => {
    walletModalOpen = state.status == "opened";
  })
  const {
    buttonState,
    onConnect,
    onDisconnect,
    publicKey,
    walletIcon,
    walletName,
  } = useWalletMultiButton({
    onSelectWallet() {
      setWalletModalOpen(true);
    },
  });
  const [copied, setCopied] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const content = useMemo(() => {
    if (children) {
      return children;
    } else if (isSigning) {
      return "Signing ...";
    } else if (user && buttonState === "connected") {
      return user.username;
    } else if (buttonState === "connecting" || buttonState === "has-wallet") {
      return labels[buttonState];
    } else {
      return labels["no-wallet"];
    }
  }, [buttonState, children, user, labels, publicKey, isSigning]);
  return (
    <>
      {/* <WalletModal open={walletModalOpen} setOpen={setWalletModalOpen} /> */}
      <EditProfile open={profileModalOpen} setOpen={setProfileModalOpen} />
      <DropdownMenu
        open={menuOpen}
        onOpenChange={(value) => setMenuOpen(value)}
      >
        <DropdownMenuTrigger
          asChild
          onPointerDown={(e) => {
            switch (buttonState) {
              case "no-wallet":
                e.preventDefault();
                setWalletModalOpen(true);
                break;
              case "has-wallet":
                e.preventDefault();
                if (onConnect) {
                  onConnect();
                }
                break;
              case "connected":
                setMenuOpen(true);

                break;
            }
          }}
        >
          <div>
            <BaseWalletConnectionButton
              {...props}
              aria-expanded={menuOpen}
              style={{
                pointerEvents: menuOpen ? "none" : "auto",
                ...props.style,
              }}
              walletIcon={
                user && buttonState === "connected"
                  ? getUserPfp(user)
                  : walletIcon
              }
              walletName={walletName}
              isPrimaryBg={buttonState !== "connected"}
            >
              {content}
            </BaseWalletConnectionButton>
          </div>
        </DropdownMenuTrigger>

        <DropdownMenuContent>
          {user && (
            <DropdownMenuItem className="cursor-pointer p-0" role="menuitem">
              <Link
                href={`/profile/${user.wallet}`}
                className="w-full px-2 py-1"
              >
                {labels["profile"]}
              </Link>
            </DropdownMenuItem>
          )}
          {publicKey ? (
            <DropdownMenuItem
              className="cursor-pointer"
              onClick={async () => {
                await navigator.clipboard.writeText(publicKey.toBase58());
                setCopied(true);
                setTimeout(() => setCopied(false), 400);
              }}
              role="menuitem"
            >
              {copied ? labels["copied"] : labels["copy-address"]}
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem
            className="cursor-pointer"
            onClick={() => {
              setWalletModalOpen(true);
              setMenuOpen(false);
            }}
            role="menuitem"
          >
            {labels["change-wallet"]}
          </DropdownMenuItem>
          {onDisconnect ? (
            <DropdownMenuItem
              className="cursor-pointer"
              onClick={() => {
                onDisconnect();
                setUser(undefined);
                fetch("/api/auth/logout", {
                  method: "POST",
                });
                setMenuOpen(false);
              }}
              role="menuitem"
            >
              {labels["disconnect"]}
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
