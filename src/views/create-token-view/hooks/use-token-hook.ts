// hooks/useCreateToken.ts
import { useAnchorWallet } from "@solana/wallet-adapter-react";
import { z } from "zod";
import { tokenSchema } from "..";
import { generateCreateCurveMsg } from "@/packages/ton-sdk";

type TokenFormData = z.infer<typeof tokenSchema>;

const useCreateToken = () => {
  const createToken = async (data: TokenFormData, metadataUri: string) => {
    // Create token logic here
    // generateCreateCurveMsg({
    //   name: data.name,
    //   description: data.description,
    //   symbol: data.ticker,
    // })
  };

  // const wallet = useAnchorWallet();

  const buildAndUploadMetadata = async (
    data: TokenFormData,
    imageUri: string
  ) => {
    try {
      // Validate the form data using the tokenSchema
      const validatedData = tokenSchema.parse(data);

      const safeString = (value?: string) =>
        value && value.trim().length > 0 ? value : undefined;

      const metadata: any = {
        name: validatedData.name,
        symbol: validatedData.ticker,
        image: imageUri,
      };

      let extensions: any = {};
      if (safeString(validatedData.description)) {
        metadata.description = validatedData.description;
      }
      if (safeString(validatedData.website)) {
        extensions["website"] = validatedData.website;
      }
      if (safeString(validatedData.telegram)) {
        extensions["telegram"] = validatedData.telegram;
      }
      if (safeString(validatedData.twitter)) {
        extensions["twitter"] = validatedData.twitter;
      }
      if (Object.keys(extensions).length > 0) {
        metadata.extensions = extensions;
      }

      const response = await fetch("/api/pin-json", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(metadata),
      });

      if (response.ok) {
        const result = (await response.json()) as any;
        if (result.status === "success") {
          return result.url;
        } else {
          throw new Error("Failed to upload metadata");
        }
      } else {
        throw new Error(`Failed to upload metadata: ${response.statusText}`);
      }
    } catch (error) {
      console.error("Error building and uploading metadata:", error);
      throw error;
    }
  };

  return { buildAndUploadMetadata };
};

export default useCreateToken;
