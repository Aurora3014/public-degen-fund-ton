import { BLACK_HOLE, TONAPI_URI } from '@/lib/constants';
import { Address } from '@ton/core';
import axios from 'axios';

interface WalletAddress {
  address: string;
  is_scam: boolean;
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

interface ApiResponse {
  balance: bigint;
  wallet_address: WalletAddress;
  jetton: Jetton;
}

export const getJettonDetails = async (account: Address, jetton: Address): Promise<ApiResponse> => {
    const accountId = account.toRawString()
    const jettonId = jetton.toRawString()
    const url = `${TONAPI_URI}/v2/accounts/${(accountId)}/jettons/${(jettonId)}`;
    console.log('==== ==== \n',url)
    try {
      const response = await axios.get<ApiResponse>(url, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching jetton details:', error);
      throw error;
    }
};