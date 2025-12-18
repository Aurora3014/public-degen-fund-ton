import { BN } from "@coral-xyz/anchor";
// import {
//   DECIMAL_FACTOR,
//   LAMPORTS_PER_SOL_BN,
//   SOL_DECIMALS,
//   TOKEN_DECIMALS,
// } from "../constants";
import { web3 } from "@coral-xyz/anchor";
import { fromNano, toNano } from "@ton/core";

export const parseUnits = (
  amount: string
): bigint | undefined => {
  // if (isNaN(parseFloat(amount))) return;

  // const base = new BN(10).pow(new BN(decimals));
  // // Split the input to handle decimal amounts correctly
  // const parts = amount.toString().split(".");
  // let bnAmount = new BN(parts[0]).mul(base);

  // if (parts.length > 1) {
  //   let fraction = parts[1];
  //   let fractionBase = new BN(10).pow(new BN(fraction.length));
  //   let fractionAmount = new BN(fraction);
  //   fractionAmount = fractionAmount.mul(base).div(fractionBase);
  //   bnAmount = bnAmount.add(fractionAmount);
  // }

  return toNano(amount);
};

export const formatUnits = (amount: string): string => {
  // const base = new BN(10).pow(new BN(decimals));
  // const integer = amount.div(base);
  // const fraction = amount.mod(base).toString(10);

  // // Properly format the fraction part to remove leading zeroes
  // const paddedFraction = fraction.padStart(decimals, "0").replace(/0+$/, "");
  // return `${integer.toString(10)}${paddedFraction ? "." + paddedFraction : ""}`;
  return fromNano(amount)
};

export const parseSol = (sol: string) => {
  return parseUnits(sol);
};

export const formatSol = (sol: string) => {
  return formatUnits(sol);
};

export const parseTokens = (token: string) => {
  return parseUnits(token);
};

export const formatTokens = (token: any) => {
  return formatUnits(token);
};

export const toBn = (number: any) => {
  return BigInt(number);
};
