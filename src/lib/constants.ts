import { BN } from "@coral-xyz/anchor";
import { Connection, LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";
import { toNano } from "@ton/core";

export const ZERO_BN = toNano(0);

export const FEE_BPS = toNano(100);
export const BPS_DENOMINATOR = toNano(10_000);

// export const TOKEN_DECIMALS = 9;
// export const DECIMAL_FACTOR = new BN(10).pow(new BN(TOKEN_DECIMALS));

// export const SOL_DECIMALS = 9;

export const TOKEN_TOTAL_SUPPLY = toNano(1_000_000_000);

export const INITIAL_TOKEN_RESERVE = toNano(793_100_000);

export const SOL_DELTA = toNano(353);
export const TOKEN_DELTA = toNano(279_900_000);

export const SCALE_FACTOR = BigInt(10 ** 9);

export const WSOLMint = "So11111111111111111111111111111111111111112";

export const TREASURY = "EKi6xXtmKAEgHzRkXxAq6G99sZf28wPD9AKNmKsC2DJ1";

export const TONCENTER_API="https://testnet.toncenter.com/api/v2" //Testnet
export const TONAPI_URI="https://testnet.tonapi.io"      //Testnet
export const TONCENTER_API_KEY="cfab8cceb2bfd94020b3f6e485194fd67818812558006af2f27a6d000e18f5e3"
// export const TONAPI_URI="https://tonapi.io"   //Mainnet
// export const TONCENTER_API="https://mainnet-v4.tonhubapi.com"   //Mainnet

export const VALID_UNTIL = 1000 * 60 * 5; // 5 minutes3
export const BLACK_HOLE="EQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM9c"