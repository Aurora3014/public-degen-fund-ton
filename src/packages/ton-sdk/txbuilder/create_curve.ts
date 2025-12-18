import { Address, Cell, TonClient, beginCell, toNano } from "@ton/ton";
import { JettonMinterConfig, MSG_RETURN_TYPE } from "../types";

import { hex } from '../build/JettonMinter.compiled.json';
import { JettonMinter, buildTokenMetadataCell } from "../wrappers/JettonMinter";
import { MASTER_ADDRESS, VALID_UNTIL } from "../constants";

const JETTON_MINTER_CODE = Cell.fromBoc(Buffer.from(hex, 'hex'))[0];

// All the number for input is not decimaled.
export const generateCreateCurveMsg = async (jettonData:JettonMinterConfig, cid: string, jettonStoreLimitUntilPublish: number, senderAddress: string, intialBuyAmount: number, masterAddress?: string): Promise <{msg: MSG_RETURN_TYPE;jettonAddress: string} | undefined> => {
    try {
        const amount = toNano(intialBuyAmount + 0.35).toString();
        const validUntil = Math.round((Date.now() + VALID_UNTIL) / 1000);
        
        const minterProvider = JettonMinter.createFromConfig({
                supply: toNano(0), // Enter the initial supply of the Jetton, **recommended to leave it as 0**
                owner: Address.parse(masterAddress ?? MASTER_ADDRESS), // Enter the address of the owner of the Jetton or leave it as senderAddress
                ...jettonData
            },
            JETTON_MINTER_CODE,
            cid
        );

        const jettonAddress = await minterProvider.address;

        const payloadBase64 = beginCell()
            .storeUint(0xfa0614af, 32)
            .storeUint(1658432, 64) 
            .storeRef(
                buildTokenMetadataCell(jettonData)
            )
            .storeRef(
                beginCell().storeStringTail(cid).endCell()
            )
            .storeCoins(toNano(jettonStoreLimitUntilPublish)) 
            .storeUint(0,32)
            .endCell()
            .toBoc()
            .toString('base64');
        
        return {
            msg: {
                validUntil: validUntil,
                from: Address.parseRaw(senderAddress).toRawString(),
                messages: [
                {
                    address: masterAddress ?? MASTER_ADDRESS,
                    amount: amount,
                    payload: payloadBase64
                }
                ]},
            jettonAddress: jettonAddress.toString()
        }
    } catch (error) {
        console.log("======  Pump.ton sdk error =====\n" + error!.toString());
    }
    
}