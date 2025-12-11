import { NextRequest, NextResponse } from 'next/server';
import { PinataSDK } from "pinata-web3";

export async function POST(request: NextRequest) {
  try {
    const { tokenId, name, program, grade, image } = await request.json();

    if (!process.env.PINATA_JWT) {
      return NextResponse.json(
        { error: "PINATA_JWT not configured in .env.local file" },
        { status: 500 }
      );
    }

    if (process.env.PINATA_JWT === 'your_pinata_jwt_token_here') {
      return NextResponse.json(
        { error: "Please replace 'your_pinata_jwt_token_here' with your actual Pinata JWT token in .env.local file. Get it from https://app.pinata.cloud/developers/api-keys" },
        { status: 500 }
      );
    }

    // Инициализация Pinata SDK
    const pinata = new PinataSDK({
      pinataJwt: process.env.PINATA_JWT,
      pinataGateway: process.env.PINATA_GATEWAY || "gateway.pinata.cloud",
    });

    // Формируем метаданные в формате OpenSea/NFT стандарта
    const metadata = {
      name: `Certificate #${tokenId} - ${name}`,
      description: `Certificate of completion for ${program} program with grade ${grade}`,
      image: image, // SVG в base64 формате
      attributes: [
        {
          trait_type: "Student Name",
          value: name
        },
        {
          trait_type: "Program",
          value: program
        },
        {
          trait_type: "Grade",
          value: grade
        },
        {
          trait_type: "Token ID",
          value: tokenId
        }
      ]
    };

    // Сохраняем JSON на Pinata с именем [tokenId].json
    const upload = await pinata.upload.json(metadata).addMetadata({
      name: `${tokenId}.json`,
      keyValues: {
        tokenId: tokenId.toString(),
        studentName: name,
        program: program,
        grade: grade
      }
    });

    const ipfsHash = upload.IpfsHash;
    
    return NextResponse.json({
      success: true,
      ipfsHash: ipfsHash,
      pinataUrl: `https://gateway.pinata.cloud/ipfs/${ipfsHash}`,
      alternativeUrls: [
        `https://ipfs.io/ipfs/${ipfsHash}`,
        `https://cloudflare-ipfs.com/ipfs/${ipfsHash}`,
        `https://${ipfsHash}.ipfs.dweb.link`
      ],
      tokenId: tokenId
    });

  } catch (error: any) {
    console.error("Error uploading to Pinata:", error);
    return NextResponse.json(
      { error: error.message || "Failed to upload metadata" },
      { status: 500 }
    );
  }
}
