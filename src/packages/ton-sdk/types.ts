import { Address } from "@ton/core";

export type JettonMinterConfig = {
    name: string;
    symbol: string;
    image: string;
    description: string;
};

export type MSG_RETURN_TYPE = {
    validUntil: number,
    from: string,
    messages: [
        {
        address: string,
        amount: string,
        payload: string
        }
    ]
}