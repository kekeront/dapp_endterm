"use client";
import { useState, useEffect } from "react";
import { ethers } from "ethers";

// --- Вставьте адрес вашего контракта (Sepolia) ---
const CONTRACT_ADDRESS = "0x84E5755AE5d7a0966666E6a0FCd760B8b71bbE59";

const ABI = [
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "to",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "approve",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "inputs": [],
    "name": "ERC721EnumerableForbiddenBatchMint",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "sender",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      },
      {
        "internalType": "address",
        "name": "owner",
        "type": "address"
      }
    ],
    "name": "ERC721IncorrectOwner",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "operator",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "ERC721InsufficientApproval",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "approver",
        "type": "address"
      }
    ],
    "name": "ERC721InvalidApprover",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "operator",
        "type": "address"
      }
    ],
    "name": "ERC721InvalidOperator",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "owner",
        "type": "address"
      }
    ],
    "name": "ERC721InvalidOwner",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "receiver",
        "type": "address"
      }
    ],
    "name": "ERC721InvalidReceiver",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "sender",
        "type": "address"
      }
    ],
    "name": "ERC721InvalidSender",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "ERC721NonexistentToken",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "owner",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "index",
        "type": "uint256"
      }
    ],
    "name": "ERC721OutOfBoundsIndex",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "to",
        "type": "address"
      },
      {
        "internalType": "string",
        "name": "name",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "program",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "grade",
        "type": "string"
      }
    ],
    "name": "mintCertificate",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "owner",
        "type": "address"
      }
    ],
    "name": "OwnableInvalidOwner",
    "type": "error"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "account",
        "type": "address"
      }
    ],
    "name": "OwnableUnauthorizedAccount",
    "type": "error"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "owner",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "approved",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "Approval",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "owner",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "operator",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "bool",
        "name": "approved",
        "type": "bool"
      }
    ],
    "name": "ApprovalForAll",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "previousOwner",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "newOwner",
        "type": "address"
      }
    ],
    "name": "OwnershipTransferred",
    "type": "event"
  },
  {
    "inputs": [],
    "name": "renounceOwnership",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "from",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "to",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "safeTransferFrom",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "from",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "to",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      },
      {
        "internalType": "bytes",
        "name": "data",
        "type": "bytes"
      }
    ],
    "name": "safeTransferFrom",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "operator",
        "type": "address"
      },
      {
        "internalType": "bool",
        "name": "approved",
        "type": "bool"
      }
    ],
    "name": "setApprovalForAll",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "from",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "to",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "Transfer",
    "type": "event"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "from",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "to",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "transferFrom",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "newOwner",
        "type": "address"
      }
    ],
    "name": "transferOwnership",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "owner",
        "type": "address"
      }
    ],
    "name": "balanceOf",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "generateSVG",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getAllCertificates",
    "outputs": [
      {
        "internalType": "uint256[]",
        "name": "ids",
        "type": "uint256[]"
      },
      {
        "components": [
          {
            "internalType": "string",
            "name": "name",
            "type": "string"
          },
          {
            "internalType": "string",
            "name": "program",
            "type": "string"
          },
          {
            "internalType": "string",
            "name": "grade",
            "type": "string"
          }
        ],
        "internalType": "struct CertificateNFT.Graduate[]",
        "name": "data",
        "type": "tuple[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "getApproved",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "name": "graduates",
    "outputs": [
      {
        "internalType": "string",
        "name": "name",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "program",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "grade",
        "type": "string"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "owner",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "operator",
        "type": "address"
      }
    ],
    "name": "isApprovedForAll",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "name",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "ownerOf",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "bytes4",
        "name": "interfaceId",
        "type": "bytes4"
      }
    ],
    "name": "supportsInterface",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "symbol",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "index",
        "type": "uint256"
      }
    ],
    "name": "tokenByIndex",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "owner",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "index",
        "type": "uint256"
      }
    ],
    "name": "tokenOfOwnerByIndex",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "tokenId",
        "type": "uint256"
      }
    ],
    "name": "tokenURI",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "totalSupply",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  }
];

export default function Home() {
  const [account, setAccount] = useState<string | null>(null);
  const [contract, setContract] = useState<any>(null);
  const [certs, setCerts] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState(""); // Для поиска (Task 5)

  // Форма минтинга
  const [form, setForm] = useState({ name: "", program: "Computer Science", grade: "A" });
  const [loading, setLoading] = useState(false);

  // Подключение
  const connectWallet = async () => {
    if (typeof window !== "undefined" && (window as any).ethereum) {
      const provider = new ethers.BrowserProvider((window as any).ethereum);
      const signer = await provider.getSigner();
      setAccount(await signer.getAddress());

      const nftContract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
      setContract(nftContract);
      loadGallery(nftContract);
    } else {
      alert("Install MetaMask");
    }
  };

  // Загрузка галереи
  const loadGallery = async (contractInstance: any) => {
    try {
      const [ids, data] = await contractInstance.getAllCertificates();

      // Формируем красивый массив
      const formatted = await Promise.all(ids.map(async (id: any, index: number) => {
        // Генерируем SVG прямо из контракта
        const svgString = await contractInstance.generateSVG(id);
        const base64Svg = btoa(svgString); // Конвертируем в base64 для отображения

        return {
          id: id.toString(),
          name: data[index].name,
          program: data[index].program,
          grade: data[index].grade,
          image: `data:image/svg+xml;base64,${base64Svg}`
        };
      }));

      setCerts(formatted.reverse());
    } catch (e) {
      console.error("Error loading gallery", e);
    }
  };

  // Минтинг
  const mint = async () => {
    if (!contract) return;
    setLoading(true);
    try {
      // 1. Минтим NFT на контракт
      const tx = await contract.mintCertificate(account, form.name, form.program, form.grade);
      const receipt = await tx.wait();
      
      // 2. Получаем tokenId из события Transfer
      const transferEvent = receipt.logs.find((log: any) => {
        try {
          const parsed = contract.interface.parseLog(log);
          return parsed?.name === "Transfer";
        } catch {
          return false;
        }
      });
      
      let tokenId;
      if (transferEvent) {
        const parsed = contract.interface.parseLog(transferEvent);
        tokenId = parsed?.args?.tokenId?.toString();
      } else {
        // Если не нашли событие, получаем totalSupply
        const totalSupply = await contract.totalSupply();
        tokenId = (totalSupply - 1).toString();
      }

      // 3. Генерируем SVG для метаданных
      const svgString = await contract.generateSVG(tokenId);
      const base64Svg = btoa(svgString);
      const imageDataUri = `data:image/svg+xml;base64,${base64Svg}`;

      // 4. Отправляем метаданные на Pinata
      const response = await fetch('/api/upload-metadata', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tokenId: tokenId,
          name: form.name,
          program: form.program,
          grade: form.grade,
          image: imageDataUri
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        const alternativeUrls = data.alternativeUrls?.join('\n') || '';
        alert(
          `✅ Certificate Minted Successfully!\n\n` +
          `Token ID: ${tokenId}\n` +
          `IPFS Hash: ${data.ipfsHash}\n\n` +
          `Metadata URLs:\n` +
          `${data.pinataUrl}\n\n` +
          `Alternative gateways:\n${alternativeUrls}\n\n` +
          `If the URL doesn't work immediately, wait 1-2 minutes for IPFS propagation.`
        );
        console.log('Metadata uploaded:', data);
      } else {
        alert(`Certificate Minted (Token ID: ${tokenId}), but failed to upload metadata: ${data.error}`);
      }
      
      loadGallery(contract);
    } catch (e) {
      console.error(e);
      alert("Error minting");
    }
    setLoading(false);
  };

  // Фильтрация (Task 5: Search Functionality)
  const filteredCerts = certs.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.program.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-gray-900 text-white p-10 font-sans">
      <header className="flex justify-between items-center mb-10">
        <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gold-400 to-yellow-200" style={{ color: 'gold' }}>
          🎓 NFT Certificates Gallery
        </h1>
        {!account ? (
          <button onClick={connectWallet} className="bg-blue-600 px-6 py-2 rounded-full hover:bg-blue-700">Connect Wallet</button>
        ) : (
          <span className="text-green-400 font-mono">{account.substring(0, 6)}...</span>
        )}
      </header>

      {/* ADMIN PANEL: MINTING */}
      {account && (
        <section className="bg-gray-800 p-6 rounded-xl mb-12 max-w-2xl mx-auto border border-gray-700">
          <h2 className="text-xl font-bold mb-4">Issued New Certificate</h2>
          <div className="grid gap-4">
            <input
              placeholder="Student Name"
              className="bg-gray-900 p-3 rounded border border-gray-600"
              value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
            />
            <input
              placeholder="Program"
              className="bg-gray-900 p-3 rounded border border-gray-600"
              value={form.program} onChange={e => setForm({ ...form, program: e.target.value })}
            />
            <select
              className="bg-gray-900 p-3 rounded border border-gray-600"
              value={form.grade} onChange={e => setForm({ ...form, grade: e.target.value })}
            >
              <option>A</option><option>A-</option><option>B+</option><option>B</option><option>C</option>
            </select>
            <button
              onClick={mint}
              disabled={loading}
              className="bg-yellow-600 hover:bg-yellow-500 text-black font-bold py-3 rounded transition-all"
            >
              {loading ? "Minting..." : "Mint NFT Certificate"}
            </button>
          </div>
        </section>
      )}

      {/* SEARCH & FILTER (Task 5) */}
      <div className="max-w-4xl mx-auto mb-8">
        <input
          placeholder="🔍 Search by Name or Program..."
          className="w-full bg-gray-800 p-4 rounded-xl border border-gray-600 text-lg focus:outline-none focus:border-yellow-500"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      {/* GALLERY GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {filteredCerts.length === 0 ? (
          <p className="text-gray-500 col-span-full text-center">No certificates found.</p>
        ) : (
          filteredCerts.map((cert) => (
            <div key={cert.id} className="bg-white text-black rounded-lg overflow-hidden shadow-2xl transform hover:scale-105 transition-all">
              <div className="p-2 bg-gray-100 border-b">
                <img src={cert.image} alt="Certificate" className="w-full h-64 object-contain bg-black" />
              </div>
              <div className="p-4">
                <h3 className="text-xl font-bold mb-1">{cert.name}</h3>
                <p className="text-gray-600 text-sm">{cert.program}</p>
                <div className="flex justify-between items-center mt-4">
                  <span className="bg-yellow-100 text-yellow-800 text-xs font-semibold px-2.5 py-0.5 rounded">Grade: {cert.grade}</span>
                  <span className="text-gray-400 text-xs">#{cert.id}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}