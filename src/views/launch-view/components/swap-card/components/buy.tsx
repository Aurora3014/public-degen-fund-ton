import { useEffect, useState } from "react";

import {
  calculateInputSol,
  calculateOutputTokens,
  calculateSlippage,
} from "@/lib/utils/token-price";
import {
  formatSol,
  formatTokens,
  parseSol,
  parseTokens,
  toBn,
} from "@/lib/utils/decimal";

import { Input } from "@/components/ui";
import { Badge } from "@/components/ui/Badge";
import { parseIpfsUrl } from "@/lib/utils/ipfs";
import { fetcher, useTokenBalance } from "@/hooks/onchain/use-token-balance";
import { BLACK_HOLE, ZERO_BN } from "@/lib/constants";
import { useLaunchStore } from "@/views/launch-view/hooks/use-launch-store";
import { cn } from "@/lib/cn";
import { LoadingButton } from "@/components/ui/loading-button";
import { useToast } from "@/components/ui/use-toast";
import { TokenDto, TradeDto } from "@/lib/data/dtos";
import { getRealtimeValue, toMil } from "@/lib/utils/shared";
import Image from "next/image";
import { useTonConnectUI, useTonWallet } from "@/components/tonconnect/src/index";
import { Address } from "@ton/core";
import { generateBuyMsg } from "@/packages/ton-sdk";

const BuyForm = (props: { token: TokenDto }) => {
  const tokenStore = useLaunchStore((state) => state.mint);

  const token = getRealtimeValue(props.token, tokenStore)!;

  const [buyAmount, setBuyAmount] = useState("");
  const [buyAmountError, setBuyAmountError] = useState("");
  const [calculatedAmount, setCalculatedAmount] = useState("");
  const [isToken, setIsToken] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const wallet = useTonWallet();

  const [solBalance, setSolBalance] = useState(
    useTokenBalance(
      Address.parse( wallet?.account.address ?? BLACK_HOLE )
    )
  )
  const [tokenBalance, setTokenBalance] = useState(
    useTokenBalance(
      Address.parse( wallet?.account.address ?? BLACK_HOLE ),
      Address.parse(token.address)
    )
  )
  const tonConnectUI = useTonConnectUI();
  const { toast } = useToast();

  const solPreset = [0.1, 0.5, 5];

  const isTradeOnDex = !!token.raydiumAmmId;

  const handleSwitch = () => {
    setIsToken((prev) => !prev);
    setBuyAmount(calculatedAmount);
  };

  // fetcher(
  //   Address.parse( wallet?.account.address ?? BLACK_HOLE ),
  //   Address.parse(token.address)
  // ).then((res) => {
  //   setTokenBalance(res)
  // })
  useEffect(() => {
    fetcher(
      Address.parse( wallet?.account.address ?? BLACK_HOLE )
    ).then((res) => 
      setSolBalance(res)
    )
    if (!buyAmount || !token) {
      setCalculatedAmount("");
      setBuyAmountError("");
      return;
    }
    const amount = isToken ? parseTokens(buyAmount) : parseSol(buyAmount);

    if (!amount || amount <= ZERO_BN) {
      setBuyAmountError("Invalid amount");
    } else if (isToken && token && amount > BigInt(token.tokenReserve)) {
      setBuyAmountError(`Insufficient ${token.symbol} liquidity`);
    } else if (!isToken && solBalance && amount > BigInt(solBalance.amount)) {
      setBuyAmountError("Insufficient TON balance");
    } else {
      setBuyAmountError("");
    }

    if (isToken) {
      const inputSol = calculateInputSol(
        parseTokens(buyAmount)!,
        BigInt(token.solReserve),
        BigInt(token.tokenReserve)
      );
      setCalculatedAmount(formatSol(inputSol.toString()).toString());
    } else {
      const outputTokens = calculateOutputTokens(
        parseSol(buyAmount)!,
        BigInt(token.solReserve),
        BigInt(token.tokenReserve)
      );
      setCalculatedAmount(formatTokens(outputTokens.toString()).toString());
    }
  }, [buyAmount, isToken, token]);

  const onSubmit = async () => {
    try {

      if (!buyAmount || !token) {
        setBuyAmountError("Please enter an amount");
        return;
      }
      const amount = isToken ? parseTokens(buyAmount) : parseSol(buyAmount);

      if (!amount || amount <= ZERO_BN) {
        setBuyAmountError("Invalid amount");
        return;
      } else if (isToken && token && amount > BigInt(token.tokenReserve)) {
        setBuyAmountError(`Insufficient ${token.symbol} liquidity`);
        return;
      } else if (!isToken && solBalance && amount > BigInt(solBalance.amount)) {
        setBuyAmountError("Insufficient TON balance");
        return;
      } else {
        setBuyAmountError("");
      }

      if (token.maxBuyWallet && Number(token.maxBuyWallet) > 0) {
        const remainingLimit = BigInt(token.maxBuyWallet) - 
          (tokenBalance?.amount ? BigInt(tokenBalance!.amount) : ZERO_BN)
        const calculatedAmountBn = isToken
          ? parseTokens(buyAmount)
          : parseTokens(calculatedAmount);

        if (calculatedAmountBn && calculatedAmountBn > remainingLimit) {
          toast({
            title: "Max Buy Limit exceeded",
            description: `Total Max Buy: ${toMil(
              formatTokens((token.maxBuyWallet).toString())
            )} ${token.symbol}. Remaining Amount: ${toMil(
              formatTokens(remainingLimit.toString())
            )} ${token.symbol}`,
            variant: "destructive",
          });
          return;
        }
      }

      setIsLoading(true);

      const body = await generateBuyMsg(token.address, isToken ? calculatedAmount : buyAmount, '0', wallet?.account.address!)
      
      tonConnectUI[0].sendTransaction( body! )
        .then((result) => {
            console.log(result)
            setIsLoading(false);
          }
        )
        .catch((err) => {
          setIsLoading(false);
          // toast({
          //   title: "Error placing order",
          //   description: err,
          //   variant: "destructive",
          // });
        })

    
  //   swapExactSolForTokens(
  //     token.address,
  //     token.bondingCurve,
  //     isToken ? calculatedAmount : buyAmount,
  //     calculateSlippage(isToken ? buyAmount : calculatedAmount, slippage)
  //   )
  //     .then((result) => {
  //       if (result.Ok) {
  //         toast({
  //           title: "Order placed successfully",
  //           description: (
  //             <div className="flex flex-row">
  //               <span>
  //                 You have successfully placed an order to buy{" "}
  //                 {isToken ? buyAmount : calculatedAmount} {token.symbol}
  //               </span>
  //               <div className="text-nowrap">
  //                 <ExplorerLink
  //                   path={`tx/${result.Ok?.txSignature}`}
  //                   label={"View Tx"}
  //                 />
  //               </div>
  //             </div>
  //           ),
  //         });
  //       } else if (result.Err) {
  //         toast({
  //           title: "Error placing order",
  //           description: `Blockchain Error: ${result.Err}`,
  //           variant: "destructive",
  //         });
  //       }
  //     })
  //     .catch((error) => {
  //       console.error("Transaction error", error);
  //       const errorMessage =
  //         error?.message ||
  //         "An unexpected error occurred during the transaction.";
  //       toast({
  //         title: "Error placing order",
  //         description: errorMessage,
  //         variant: "destructive",
  //       });
  //     })
  //     .finally(() => {
  //       setIsLoading(false);
  //     });
    } catch (error) {
      console.error(error)
      toast({
        title: "Error placing order",
        description: "Unexpected Error, Error code 0x33425",
        variant: "destructive",
      });
      setIsLoading(false);

    }
};

  return (
    <div className="bg-card p-4 rounded-md space-y-3">
      <div className="flex justify-between">
        <div>
          <Badge
            variant="secondary"
            className="cursor-pointer"
            onClick={handleSwitch}
          >
            {isToken ? "Switch to TON" : `Switch to ${token?.symbol}`}
          </Badge>
        </div>
        {/* <Badge variant="secondary" className="cursor-pointer">
          Set slippage
        </Badge> */}
        {/* <ChainConfig /> */}
      </div>
      <div>
        <Input
          type="number"
          placeholder={isToken ? `Amount of ${token?.symbol}` : "Amount of TON"}
          min={0}
          value={buyAmount}
          onChange={(e) => setBuyAmount(e.target.value)}
          className={cn(buyAmountError && "border-destructive")}
          baseUnit={
            <div className="flex gap-2 items-center">
              <span>{isToken ? token?.symbol : "TON"}</span>
              {isToken && token ? (
                <Image
                  src={parseIpfsUrl(token.imageUri)}
                  alt={token?.symbol}
                  className="w-6 h-6 rounded-full"
                  height={24}
                  width={24}
                />
              ) : (
                <Image
                  src="/assets/ton.svg"
                  alt="TON"
                  className="w-6 h-6"
                  height={24}
                  width={24}
                />
              )}
            </div>
          }
        />
        <span className="text-destructive text-xs">{buyAmountError}</span>
      </div>
      {calculatedAmount && (
        <div className="text-muted-foreground text-xs">
          {isToken
            ? `Cost: ${calculatedAmount} TON`
            : `You will receive: ${calculatedAmount} ${token?.symbol}`}
        </div>
      )}
      {!isToken && (
        <div className="flex flex-row justify-between items-center">
          <div className="flex flex-row gap-1">
            {solPreset.map((p) => (
              <Badge
                variant="secondary"
                className="cursor-pointer"
                key={p}
                onClick={() => setBuyAmount(p.toString())}
              >
                {p} TON
              </Badge>
            ))}
          </div>

          <div>
            {solBalance && (
              <span
                className="text-muted-foreground text-xs cursor-pointer"
                onClick={() => setBuyAmount(solBalance.amount ?? "")}
              >
                {solBalance.uiAmountString} TON
              </span>
            )}
          </div>
        </div>
      )}
      <LoadingButton
        onClick={onSubmit}
        loading={isLoading}
        className="w-full hover:bg-[#0780c2] mb-4"
      >
        Trade
      </LoadingButton>
      {token.maxBuyWallet && Number(token.maxBuyWallet) > 0 && (
        <span className="text-muted-foreground text-xs mt-4">
          Max Buy: {toMil(formatTokens(BigInt(token.maxBuyWallet)))}{" "}
          {token.symbol}
        </span>
      )}
      {token.maxBuyWallet &&
        Number(token.maxBuyWallet) > 0 &&
        tokenBalance?.amount &&
        toBn(token.maxBuyWallet) - toBn(tokenBalance.amount) && (
          <span className="text-muted-foreground text-xs mt-4">
            {toBn(token.maxBuyWallet)
               - toBn(tokenBalance.amount)
               >= (ZERO_BN)
              ? ` (${toMil(
                  formatTokens(
                    toBn(token.maxBuyWallet) - toBn(tokenBalance.amount)
                  )
                )} left)`
              : `(limit reached)`}
          </span>
        )}
    </div>
  );
};

export default BuyForm;
