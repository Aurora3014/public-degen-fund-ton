import { useState, useEffect } from 'react';
import { TonClient, TonClient4 } from '@ton/ton';
import { TONCENTER_API, TONCENTER_API_KEY } from '@/lib/constants';

// Define the useTonClient hook
const useTonClient = () => {
  const [client, setClient] = useState<TonClient | null>();

  useEffect(() => {
    const initializeClient = async () => {
      const tonClient = new TonClient({
        endpoint: TONCENTER_API! + `?api_key=${TONCENTER_API_KEY}`,
      });

      setClient(tonClient);
    };

    initializeClient();
  }, []);

  return client;
};

export default useTonClient;