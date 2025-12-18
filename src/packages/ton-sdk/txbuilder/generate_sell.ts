import { Address, Cell, JettonWallet, OpenedContract, TonClient, beginCell, toNano } from "@ton/ton";
import { MASTER_ADDRESS, VALID_UNTIL } from "../constants";
import { MSG_RETURN_TYPE } from "../types";
import { JettonRoot } from "@dedust/sdk";

const tonClient = new TonClient({
    endpoint: `https://testnet.toncenter.com/api/v2/jsonRPC`
});
// All the number for input is not decimaled.
export const generateSellMsg = async (jettonAddress: string, sellJettonAmount: string, minAskOutAmount: string, senderAddress: string, masterAddress?: string): Promise <MSG_RETURN_TYPE | undefined> => {
    try {
        const amount = toNano(0.15).toString();
        const validUntil = Math.round((Date.now() + VALID_UNTIL) / 1000);

        const curveAddress = ( await tonClient.runMethod( Address.parse(masterAddress ?? MASTER_ADDRESS), 
            'get_curve_address', 
            [{
                type:'slice',
                cell: beginCell()
                    .storeAddress(Address.parse(jettonAddress))
                    .endCell()
            }])).stack.readAddress();
        
        const jettonRoot = tonClient.open(JettonRoot.createFromAddress(Address.parse(jettonAddress)));

        let jettonWallet: OpenedContract<JettonWallet>;
        jettonWallet = tonClient.open(await jettonRoot.getWallet(Address.parseRaw(senderAddress)));

        const forwardPayload = beginCell()
            .storeUint(0, 32) // 0 opcode means we have a comment
            .storeCoins(toNano(minAskOutAmount)) //slippage amount
            .endCell();
        // prepare payload for the jetton mint message
        const payloadBase64 = beginCell()
            .storeUint(0x0f8a7ea5, 32) // opcode for jetton transfer
            .storeUint(0, 64) // query id
            .storeCoins(toNano(sellJettonAmount)) // jetton amount, amount * 10^9
            .storeAddress(curveAddress)
            .storeAddress(Address.parse(senderAddress)) // response destination
            .storeBit(0) // no custom payload
            .storeCoins(toNano('0.117')) // forward amount - if >0, will send notification message
            .storeBit(1) // we store forwardPayload as a reference
            .storeRef(forwardPayload)
            .endCell()
            .toBoc()
            .toString('base64');

        return {
            validUntil: validUntil,
            from: Address.parse(senderAddress).toRawString(),
            messages: [
                {
                    address: jettonWallet.address.toString(),
                    amount: amount,
                    payload: payloadBase64
                }
            ]
        }
    } catch (error) {
        console.log("======  Pump.ton sdk error =====\n" + error!.toString());
    }
    
}