// pages/api/upload-metadata.ts
import { NextRequest, NextResponse } from "next/server";
import ShortUniqueId from "short-unique-id";

const { randomUUID } = new ShortUniqueId({ length: 10 });

export async function POST(request: NextRequest) {
  const data = await request.json();

  try {
    const randomName = randomUUID();

    const response = await fetch(
      "https://api.pinata.cloud/pinning/pinJSONToIPFS",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.PINATA_KEY}`,
        },
        body: JSON.stringify({
          pinataContent: data,
          pinataMetadata: {
            name: `${randomName}.json`,
          },
          pinataOptions: {
            cidVersion: 1,
          },
        }),
      }
    );

    if (response.ok) {
      const result = (await response.json()) as any;
      const ipfsHash = result.IpfsHash;
      const metadataUrl = `https://ipfs.io/ipfs/${ipfsHash}`;
      return NextResponse.json({ status: "success", url: metadataUrl });
    } else {
      throw new Error(`Failed to upload metadata: ${response.statusText}`);
    }
  } catch (error) {
    console.error("Error uploading metadata:", error);
    return NextResponse.json(
      { status: "error", message: "Failed to upload metadata" },
      { status: 500 }
    );
  }
}
