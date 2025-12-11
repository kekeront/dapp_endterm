// Типы для NFT Certificate DApp

export interface Certificate {
  id: string;
  name: string;
  program: string;
  grade: string;
  image: string;
}

export interface MintFormData {
  name: string;
  program: string;
  grade: string;
}

export interface NFTMetadata {
  name: string;
  description: string;
  image: string;
  attributes: NFTAttribute[];
}

export interface NFTAttribute {
  trait_type: string;
  value: string;
}

export interface PinataUploadResponse {
  success: boolean;
  ipfsHash: string;
  pinataUrl: string;
  alternativeUrls: string[];
  tokenId: string;
}

export interface PinataErrorResponse {
  error: string;
}

export interface PinataGetMetadataResponse {
  success: boolean;
  metadata: NFTMetadata;
  ipfsHash: string;
  pinataUrl: string;
  tokenId: string;
}
