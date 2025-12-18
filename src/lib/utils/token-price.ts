// import { BN } from "@coral-xyz/anchor";
import { BPS_DENOMINATOR, FEE_BPS, SOL_DELTA, TOKEN_DELTA } from "../constants";

export const calculateOutputTokens = (
  inputSol: bigint,
  solReserve: bigint,
  tokenReserve: bigint
) => {
  const virtualSolReserve = solReserve + SOL_DELTA;
  const virtualTokenReserve = tokenReserve + TOKEN_DELTA;
  const invariant = virtualSolReserve * virtualTokenReserve;

  const inputSolAfterFee = inputSol - inputSol * FEE_BPS / BPS_DENOMINATOR

  const newVirtualSolReserves = virtualSolReserve + inputSolAfterFee;

  const newVirtualTokenReserves = invariant / newVirtualSolReserves  + BigInt(1);

  const outputTokens = virtualTokenReserve - newVirtualTokenReserves;

  return outputTokens > tokenReserve ? tokenReserve : outputTokens;
};

export const calculateInputSol = (
  outputTokens: bigint,
  solReserve: bigint,
  tokenReserve: bigint
) => {
  const virtualSolReserve = solReserve + SOL_DELTA;
  const virtualTokenReserve = tokenReserve + TOKEN_DELTA;

  const invariant = virtualSolReserve * virtualTokenReserve;

  const newVirtualTokenReserves = virtualTokenReserve - outputTokens;

  const newVirtualSolReserves = invariant / newVirtualTokenReserves + BigInt(1);

  const inputSolWithoutFee = newVirtualSolReserves - virtualSolReserve;

  const inputSol = inputSolWithoutFee * BPS_DENOMINATOR / (BPS_DENOMINATOR - FEE_BPS);

  return inputSol;
};

export const calculateOutputSol = (
  inputTokens: bigint,
  solReserve: bigint,
  tokenReserve: bigint
) => {
  const virtualSolReserve = solReserve + SOL_DELTA;
  const virtualTokenReserve = tokenReserve + TOKEN_DELTA;

  const invariant = virtualSolReserve * virtualTokenReserve;

  const newVirtualTokenReserves = virtualTokenReserve + inputTokens;

  const newVirtualSolReserves = invariant / newVirtualTokenReserves + BigInt(1);

  const outputSol = virtualSolReserve - newVirtualSolReserves;

  const outputSolAfterFee = outputSol - outputSol * FEE_BPS / BPS_DENOMINATOR;

  return outputSolAfterFee;
};

export const calculateSlippage = (amountOut: string, slippageBps: number) => {
  const amount = BigInt(amountOut);
  return (amount - amount * BigInt(slippageBps) / BigInt(100)).toString();
};
