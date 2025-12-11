// Константы для проекта

// Адрес контракта в Sepolia
export const CONTRACT_ADDRESS = "0x84E5755AE5d7a0966666E6a0FCd760B8b71bbE59";

// Доступные программы обучения
export const PROGRAMS = [
  "Computer Science",
  "Data Science",
  "Information Systems",
  "Software Engineering",
  "Cybersecurity",
  "Artificial Intelligence"
] as const;

// Доступные оценки
export const GRADES = ["A", "A-", "B+", "B", "B-", "C+", "C"] as const;

// IPFS Gateways
export const IPFS_GATEWAYS = {
  PINATA: "https://gateway.pinata.cloud/ipfs/",
  IPFS_IO: "https://ipfs.io/ipfs/",
  CLOUDFLARE: "https://cloudflare-ipfs.com/ipfs/",
  DWEB: "https://{hash}.ipfs.dweb.link"
} as const;

// Сети
export const NETWORKS = {
  SEPOLIA: {
    chainId: "0xaa36a7", // 11155111 в hex
    chainName: "Sepolia",
    rpcUrls: ["https://rpc.sepolia.org"],
    blockExplorerUrls: ["https://sepolia.etherscan.io"]
  }
} as const;

// Утилиты
export const truncateAddress = (address: string): string => {
  return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
};

export const getIpfsUrl = (hash: string, gateway: keyof typeof IPFS_GATEWAYS = "PINATA"): string => {
  if (gateway === "DWEB") {
    return IPFS_GATEWAYS.DWEB.replace("{hash}", hash);
  }
  return `${IPFS_GATEWAYS[gateway]}${hash}`;
};

export const getAllIpfsUrls = (hash: string): string[] => {
  return [
    getIpfsUrl(hash, "PINATA"),
    getIpfsUrl(hash, "IPFS_IO"),
    getIpfsUrl(hash, "CLOUDFLARE"),
    getIpfsUrl(hash, "DWEB")
  ];
};
