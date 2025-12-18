import { FC, useEffect } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { useTonConnectModal, useTonWallet } from "../tonconnect/src/index";

type Props = {
  onUseWalletClick: () => void;
};

export const SelectAndConnectWalletButton: FC<Props> = ({
  onUseWalletClick,
}) => {
  const { state, open, close } = useTonConnectModal();
  const walletInstance = useTonWallet();
  const publicKey = walletInstance?.account.publicKey;
  
  // useEffect(() => {
  //   if (!publicKey && wallet) {
  //     try {
  //       connect();
  //     } catch (error) {
  //       console.log("Error connecting to the wallet: ", (error as any).message);
  //     }
  //   }
  // }, [wallet]);

  const handleWalletClick = () => {
    try {
      if (!walletInstance) {
        open();
      } else {
        close();
      }
      onUseWalletClick();
    } catch (error) {
      console.log("Error connecting to the wallet: ", (error as any).message);
    }
  };

  return (
    <button
      className="btn btn-primary btn-lg"
      disabled={!!!walletInstance}
      onClick={handleWalletClick}
    >
      {publicKey ? <div>Use Wallet Address</div> : <div>Connect Wallet</div>}
    </button>
  );
};
