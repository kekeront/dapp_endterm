import { NextRequest, NextResponse } from 'next/server';
import { PinataSDK } from "pinata-web3";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tokenId = searchParams.get('tokenId');

    if (!tokenId) {
      return NextResponse.json(
        { error: "tokenId parameter is required" },
        { status: 400 }
      );
    }

    if (!process.env.PINATA_JWT) {
      return NextResponse.json(
        { error: "PINATA_JWT not configured" },
        { status: 500 }
      );
    }

    const pinata = new PinataSDK({
      pinataJwt: process.env.PINATA_JWT,
      pinataGateway: process.env.PINATA_GATEWAY || "gateway.pinata.cloud",
    });

    // Получаем список файлов с метаданными для конкретного tokenId
    const files = await pinata.listFiles()
      .keyValue("tokenId", tokenId)
      .name(`${tokenId}.json`);

    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: "Metadata not found for this token ID" },
        { status: 404 }
      );
    }

    const file = files[0];
    const gatewayUrl = `https://gateway.pinata.cloud/ipfs/${file.ipfs_pin_hash}`;

    // Получаем сам JSON файл
    const metadataResponse = await fetch(gatewayUrl);
    const metadata = await metadataResponse.json();

    return NextResponse.json({
      success: true,
      metadata: metadata,
      ipfsHash: file.ipfs_pin_hash,
      pinataUrl: gatewayUrl,
      tokenId: tokenId
    });

  } catch (error: any) {
    console.error("Error fetching from Pinata:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch metadata" },
      { status: 500 }
    );
  }
}
