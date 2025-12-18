import { Address, fromNano } from "@ton/ton";
import { postAddressBalance } from "@/packages/axios/get-address-balance";
import { getJettonDetails } from "@/packages/axios/get-jetton-balance";
import { useEffect, useState } from "react";

export const fetcher = async (
  owner: Address,
  mint?: Address,
) => {

  if (!owner && !mint) throw new Error("No owner or mint provided");
  const decimals = 9;
  if (!mint) {

    const res = await postAddressBalance(owner.toString());
    const amountNum = BigInt(res.result)

    return {
      amount: amountNum.toString(),
      decimals,
      uiAmount: fromNano(amountNum),
      uiAmountString: (+fromNano(amountNum)).toFixed(4),
    };
  } else {
    console.log(owner)
    const detail = await getJettonDetails(owner, mint);
    console.log({
      amount: detail.balance.toString(),
      decimals,
      uiAmount: fromNano(detail.balance),
      uiAmountString: (+fromNano(detail.balance)).toFixed(4),
    },)
    return {
      amount: detail.balance.toString(),
      decimals,
      uiAmount: fromNano(detail.balance),
      uiAmountString: (+fromNano(detail.balance)).toFixed(4),

    }
  }
};

export const useTokenBalance = (owner: Address, mint?: Address) => {
  const [response, setResponse] = useState<{ amount: string, decimals: number, uiAmount: string, uiAmountString: string }>(
    {
      amount: '0',
      decimals: 9,
      uiAmount: '0',
      uiAmountString: '0',

    }
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetcher(owner, mint);
        setResponse(res);
      } catch (error) {
        console.log(error)
      }

    }
    fetchData();
  }, [useState])
  return response
}