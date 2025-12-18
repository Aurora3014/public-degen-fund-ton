import { TOKEN_PROGRAM_ID } from "@solana/spl-token";
import {
  Connection,
  GetProgramAccountsFilter,
  ParsedAccountData,
} from "@solana/web3.js";
import { TOKEN_TOTAL_SUPPLY } from "../constants";
import { getJettonHolders } from "@/packages/axios/get-jetton-holders";
import { Address } from "@ton/core";
import { getJettonBalances } from "@/packages/axios/get-account-jettons";

export const getTokenHolders = async (tokenAddress: string) => {
  // const accounts = await CONNECTION.getParsedProgramAccounts(TOKEN_PROGRAM_ID, {
  //   filters: [
  //     {
  //       dataSize: 165,
  //     },
  //     {
  //       memcmp: {
  //         offset: 0,
  //         bytes: tokenAddress,
  //       },
  //     },
  //   ],
  // });
  const snapshot: string[][] = [];

  const totalBalance = TOKEN_TOTAL_SUPPLY; //? unknown 6
  const holders = await getJettonHolders(Address.parse(tokenAddress), 1000, 0);
  for (const singeAddress of holders.addresses) {
    const address = Address.parseRaw(singeAddress?.owner.address).toString();
    const amount = BigInt(singeAddress?.balance);
    // console.log(address, amount);
    if (address && amount)
      snapshot.push([address.toString(), Number((amount * BigInt(100)) / totalBalance).toFixed(2)]);
  }

  snapshot.sort((a, b) => Number(b[1]) - Number(a[1]));

  return snapshot;
};

export const getTokenBalances = async (
  wallet: string,
  tokenMintIds: string[]
) => {
  const tokenBalances: { [mintId: string]: number } = {};

  const tokenBalance = await getJettonBalances(Address.parse(wallet).toRawString());

  tokenBalance.balances.forEach((account) => {
    if (tokenMintIds.includes(Address.parse(account.jetton.address).toString())) {
      tokenBalances[Address.parse(account.jetton.address).toString()] = +account.balance;
    }
  });

  return tokenBalances;
};
