import { TONAPI_URI } from '@/lib/constants';
import axios from 'axios';

interface JettonPrice {
  TON: number;
}

interface PriceDiff {
  TON: string;
}

interface JettonPrices {
  prices: JettonPrice;
  diff_24h: PriceDiff;
  diff_7d: PriceDiff;
  diff_30d: PriceDiff;
}

interface WalletAddress {
  address: string;
  name: string;
  is_scam: boolean;
  icon: string;
  is_wallet: boolean;
}

interface Jetton {
  address: string;
  name: string;
  symbol: string;
  decimals: number;
  image: string;
  verification: string;
}

interface Lock {
  amount: string;
  till: number;
}

interface JettonBalance {
  balance: string;
  price: JettonPrices;
  wallet_address: WalletAddress;
  jetton: Jetton;
  extensions: string[];
  lock: Lock;
}

interface JettonBalancesResponse {
  balances: JettonBalance[];
}

export const getJettonBalances = async (accountId: string): Promise<JettonBalancesResponse> => {
  try {
    const url = `${TONAPI_URI}/v2/accounts/${accountId}/jettons`;
    const response = await axios.get<JettonBalancesResponse>(url);
    return response.data;
  } catch (error) {
    console.error('Error fetching jetton balances:', error);
    throw error;
  }
};