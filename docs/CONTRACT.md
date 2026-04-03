# 📜 Smart Contract - Certificate NFT

## Информация о контракте

**Network**: Ethereum Sepolia Testnet  
**Contract Address**: `0x84E5755AE5d7a0966666E6a0FCd760B8b71bbE59`  
**Standard**: ERC721Enumerable + Ownable  
**Name**: CertificateNFT  
**Symbol**: CERT

## Основные функции

### Минтинг (только owner)

```solidity
function mintCertificate(
    address to,
    string memory name,
    string memory program,
    string memory grade
) public onlyOwner
```

**Параметры:**
- `to` - адрес получателя NFT
- `name` - имя студента
- `program` - программа обучения
- `grade` - оценка

**События:**
- `Transfer(address indexed from, address indexed to, uint256 indexed tokenId)`

### Получение всех сертификатов

```solidity
function getAllCertificates() 
    public 
    view 
    returns (
        uint256[] memory ids,
        Graduate[] memory data
    )
```

**Возвращает:**
- `ids` - массив всех tokenId
- `data` - массив структур с данными (name, program, grade)

### Генерация SVG

```solidity
function generateSVG(uint256 tokenId) 
    public 
    view 
    returns (string memory)
```

**Возвращает**: SVG код сертификата

### Token URI

```solidity
function tokenURI(uint256 tokenId) 
    public 
    view 
    override 
    returns (string memory)
```

**Возвращает**: Data URI с JSON метаданными (base64)

## Структуры данных

### Graduate

```solidity
struct Graduate {
    string name;
    string program;
    string grade;
}
```

### Mapping

```solidity
mapping(uint256 => Graduate) public graduates;
```

## ERC721 стандартные функции

- `balanceOf(address owner)` - количество NFT у адреса
- `ownerOf(uint256 tokenId)` - владелец токена
- `totalSupply()` - общее количество токенов
- `tokenByIndex(uint256 index)` - tokenId по индексу
- `tokenOfOwnerByIndex(address owner, uint256 index)` - tokenId владельца по индексу
- `approve(address to, uint256 tokenId)` - одобрение передачи
- `getApproved(uint256 tokenId)` - получить одобренный адрес
- `setApprovalForAll(address operator, bool approved)` - одобрить оператора
- `isApprovedForAll(address owner, address operator)` - проверка оператора
- `transferFrom(address from, address to, uint256 tokenId)` - передача
- `safeTransferFrom(address from, address to, uint256 tokenId)` - безопасная передача

## Ownable функции

- `owner()` - текущий владелец контракта
- `transferOwnership(address newOwner)` - передать ownership
- `renounceOwnership()` - отказаться от ownership

## Пример использования с ethers.js

### Подключение к контракту

```typescript
import { ethers } from 'ethers';

const CONTRACT_ADDRESS = "0x84E5755AE5d7a0966666E6a0FCd760B8b71bbE59";
const ABI = [...]; // Ваш ABI

const provider = new ethers.BrowserProvider(window.ethereum);
const signer = await provider.getSigner();
const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
```

### Минтинг сертификата

```typescript
const tx = await contract.mintCertificate(
    "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
    "John Doe",
    "Computer Science",
    "A"
);
const receipt = await tx.wait();
console.log("Minted! TX:", receipt.hash);
```

### Получение всех сертификатов

```typescript
const [ids, data] = await contract.getAllCertificates();

for (let i = 0; i < ids.length; i++) {
    console.log(`Token ${ids[i]}: ${data[i].name} - ${data[i].program} - ${data[i].grade}`);
}
```

### Генерация SVG

```typescript
const tokenId = 1;
const svg = await contract.generateSVG(tokenId);
console.log("SVG:", svg);

// Конвертация в base64 для отображения
const base64Svg = btoa(svg);
const imageUrl = `data:image/svg+xml;base64,${base64Svg}`;
```

### Получение Token URI

```typescript
const tokenId = 1;
const uri = await contract.tokenURI(tokenId);
console.log("Token URI:", uri);

// URI в формате data:application/json;base64,...
// Декодируем:
const json = atob(uri.split(',')[1]);
const metadata = JSON.parse(json);
console.log("Metadata:", metadata);
```

### Получение владельца токена

```typescript
const tokenId = 1;
const owner = await contract.ownerOf(tokenId);
console.log("Owner:", owner);
```

### Проверка баланса

```typescript
const address = "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb";
const balance = await contract.balanceOf(address);
console.log("Balance:", balance.toString());
```

## События и фильтрация

### Прослушивание событий Transfer

```typescript
contract.on("Transfer", (from, to, tokenId) => {
    console.log(`Token ${tokenId} transferred from ${from} to ${to}`);
});
```

### Получение событий из прошлого

```typescript
const filter = contract.filters.Transfer(null, null, null);
const events = await contract.queryFilter(filter);

for (const event of events) {
    console.log("Event:", event.args);
}
```

### Получение tokenId из транзакции минта

```typescript
const tx = await contract.mintCertificate(...);
const receipt = await tx.wait();

// Найти событие Transfer
const transferEvent = receipt.logs.find(log => {
    try {
        const parsed = contract.interface.parseLog(log);
        return parsed?.name === "Transfer";
    } catch {
        return false;
    }
});

if (transferEvent) {
    const parsed = contract.interface.parseLog(transferEvent);
    const tokenId = parsed.args.tokenId;
    console.log("Minted Token ID:", tokenId.toString());
}
```

## Интеграция с фронтендом

### Проверка сети

```typescript
const provider = new ethers.BrowserProvider(window.ethereum);
const network = await provider.getNetwork();

if (network.chainId !== 11155111n) {
    alert("Please switch to Sepolia network!");
    // Запрос смены сети
    await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0xaa36a7' }], // 11155111 в hex
    });
}
```

### Обработка ошибок

```typescript
try {
    const tx = await contract.mintCertificate(...);
    await tx.wait();
} catch (error: any) {
    if (error.code === 'ACTION_REJECTED') {
        console.log("User rejected transaction");
    } else if (error.code === 'INSUFFICIENT_FUNDS') {
        console.log("Insufficient funds for gas");
    } else {
        console.error("Error:", error.message);
    }
}
```

## Gas оптимизация

Примерный расход газа:
- **mintCertificate**: ~150,000 - 200,000 gas
- **getAllCertificates**: бесплатно (view)
- **generateSVG**: бесплатно (view)
- **tokenURI**: бесплатно (view)

## Верификация контракта

Если контракт не верифицирован на Etherscan:

1. Перейдите на [Sepolia Etherscan](https://sepolia.etherscan.io/)
2. Найдите контракт по адресу
3. Перейдите в "Contract" → "Verify and Publish"
4. Выберите компилятор и версию Solidity
5. Вставьте исходный код
6. Укажите constructor arguments (если были)
7. Нажмите "Verify and Publish"

## Обновление контракта

Контракт не upgradeable. Для обновления:

1. Разверните новый контракт
2. Обновите `CONTRACT_ADDRESS` в `app/page.tsx`
3. Опционально: миграция данных (если нужно)

## Security Best Practices

- ✅ Контракт использует `onlyOwner` для минтинга
- ✅ Используется проверенная библиотека OpenZeppelin
- ✅ Нет функций для паузы или изменения данных после минта
- ⚠️ Владелец может передать ownership - будьте осторожны
- ⚠️ Убедитесь, что у owner достаточно ETH для минтинга

## Просмотр на Etherscan

[View on Sepolia Etherscan](https://sepolia.etherscan.io/address/0x84E5755AE5d7a0966666E6a0FCd760B8b71bbE59)

Здесь вы можете:
- Просмотреть все транзакции
- Читать данные контракта
- Проверить verified source code (если верифицирован)
- Просмотреть события (Events)
- Проверить balance контракта
