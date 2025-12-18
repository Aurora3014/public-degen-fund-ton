export declare function generateCreateCurveMsg(
    jettonData: JettonMinterConfig,
    jettonStoreLimitUntilPublish: number,
    senderAddress: string,
    masterAddress?: string
  ): Promise<{ msg: MSG_RETURN_TYPE; jettonAddress: string } | undefined>;

  export declare function generateBuyMsg(
    jettonAddress: string,
    buyTonAmount: number,
    minAskOutAmount: number,
    senderAddress: string,
    masterAddress?: string
  ): Promise<MSG_RETURN_TYPE | undefined>;

  export declare function generateSellMsg(
    jettonAddress: string,
    sellJettonAmount: number,
    minAskOutAmount: number,
    senderAddress: string,
    masterAddress?: string
  ): Promise<MSG_RETURN_TYPE | undefined>;

  export interface JettonMinterConfig {
    name: string;
    symbol: string;
    image: string;
    description: string;
  }
  
  export interface MSG_RETURN_TYPE {
    validUntil: number;
    from: string;
    messages: {
      address: string;
      amount: string;
      payload: string;
    }[];
  }