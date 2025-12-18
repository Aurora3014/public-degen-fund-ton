import { BLACK_HOLE, TONCENTER_API, TONCENTER_API_KEY } from '@/lib/constants';
import axios from 'axios';

interface ApiResponse {
  ok: boolean;
  result: string;
}

export const postAddressBalance = async (address: string): Promise<ApiResponse> => {
  try {
    if (address.toString() == BLACK_HOLE)
      return {
        ok: true,
        result: '0'
      };

    const response = await axios.get<ApiResponse>(TONCENTER_API! + `/getAddressBalance?address=${address}&api_key=${TONCENTER_API_KEY}`);
    return response.data;
  } catch (error) {
    console.error('Error posting address balance:', error);
    throw error;
  }
};
