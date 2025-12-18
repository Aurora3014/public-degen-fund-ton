import { TONAPI_URI } from '@/lib/constants';
import { Address } from '@ton/core';
import axios from 'axios';

interface Owner {
  address: string;
  name: string;
  is_scam: boolean;
  icon: string;
  is_wallet: boolean;
}

interface AddressType {
  address: string;
  owner: Owner;
  balance: string;
}

interface ApiResponse {
  addresses: AddressType[];
  total: number;
}

export const getJettonHolders = async (account: Address, limit: number, offset: number): Promise<ApiResponse> => {

  const accountId = account.toRawString();
  const url = `${TONAPI_URI}/v2/jettons/${(accountId)}/holders?limit=${limit}&offset=${offset}`;
  try {
    const response = await axios.get<ApiResponse>(url, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching jetton holders:', error);
    throw error;
  }
};
