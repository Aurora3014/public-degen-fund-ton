import { Address, Cell, TonClient, beginCell, toNano } from "@ton/ton";

import { hex } from '../build/JettonMinter.compiled.json';
import { MASTER_ADDRESS, VALID_UNTIL } from "../constants";
import { MSG_RETURN_TYPE } from "../types";

const tonClient = new TonClient({
    endpoint: `https://testnet.toncenter.com/api/v2/jsonRPC`
});
// All the number for input is not decimaled.
export const generateBuyMsg = async (jettonAddress: string, buyTonAmount: string, minAskOutAmount: string, senderAddress: string, masterAddress?: string): Promise <MSG_RETURN_TYPE | undefined> => {
    try {
        const amount = toNano(+buyTonAmount + 0.1).toString();
        const validUntil = Math.round((Date.now() + VALID_UNTIL) / 1000);

        const curveAddress = ( await tonClient.runMethod( Address.parse(masterAddress ?? MASTER_ADDRESS), 
            'get_curve_address', 
            [{
                type:'slice',
                cell: beginCell()
                    .storeAddress(Address.parse(jettonAddress))
                    .endCell()
            }])).stack.readAddress();
        
        const payloadBase64 = beginCell()
                .storeUint(0xfa0102af, 32) // opcode for state setting
                .storeUint(13687434, 64) // opcode for state setting
                .storeCoins(toNano(minAskOutAmount)) //slippage amount
                .endCell()
                .toBoc()
                .toString('base64');

        return {
            validUntil: validUntil,
            from: Address.parse(senderAddress).toRawString(),
            messages: [
                {
                    address: curveAddress.toString(),
                    amount: amount,
                    payload: payloadBase64
                }
            ]
        }
    } catch (error) {
        console.log("======  Pump.ton sdk error =====\n" + error!.toString());
    }
    
}