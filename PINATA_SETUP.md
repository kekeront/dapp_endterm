# NFT Certificate dApp - Инструкция по настройке Pinata

## Что было добавлено

1. **API роут для сохранения метаданных на Pinata**: `app/api/upload-metadata/route.ts`
2. **Автоматическая отправка метаданных после минтинга NFT**
3. **Сохранение JSON метаданных в формате `[tokenId].json` на Pinata IPFS**

## Настройка Pinata

### Шаг 1: Создайте аккаунт на Pinata

1. Перейдите на [https://app.pinata.cloud](https://app.pinata.cloud)
2. Зарегистрируйтесь или войдите в систему

### Шаг 2: Получите JWT токен

1. Перейдите в раздел **API Keys**: [https://app.pinata.cloud/developers/api-keys](https://app.pinata.cloud/developers/api-keys)
2. Нажмите **New Key**
3. Установите права:
   - ✅ `pinFileToIPFS`
   - ✅ `pinJSONToIPFS`
   - ✅ `unpin` (опционально)
4. Дайте ключу понятное имя, например: `NFT Certificate dApp`
5. Нажмите **Create Key**
6. **ВАЖНО**: Скопируйте JWT токен - он больше не будет показан!

### Шаг 3: Настройте переменные окружения

1. Откройте файл `.env.local` в корне проекта
2. Замените `your_pinata_jwt_token_here` на ваш JWT токен:

```env
PINATA_JWT=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySW5mb3JtYX...
```

### Шаг 4: Перезапустите сервер разработки

```bash
pnpm dev
```

## Как это работает

1. **Пользователь минтит NFT** через форму на фронтенде
2. **Транзакция отправляется на контракт** в блокчейне (Sepolia)
3. **После подтверждения транзакции**:
   - Получается `tokenId` из события `Transfer`
   - Генерируется SVG изображение сертификата
   - Формируется JSON метаданные в формате OpenSea/NFT стандарта
4. **Метаданные отправляются на API** `/api/upload-metadata`
5. **API сохраняет JSON на Pinata IPFS** с именем `[tokenId].json`
6. **Возвращается IPFS хэш и URL** для доступа к метаданным

## Формат метаданных (JSON)

Сохраняемый JSON файл соответствует стандарту OpenSea:

\`\`\`json
{
  "name": "Certificate #1 - John Doe",
  "description": "Certificate of completion for Computer Science program with grade A",
  "image": "data:image/svg+xml;base64,...",
  "attributes": [
    {
      "trait_type": "Student Name",
      "value": "John Doe"
    },
    {
      "trait_type": "Program",
      "value": "Computer Science"
    },
    {
      "trait_type": "Grade",
      "value": "A"
    },
    {
      "trait_type": "Token ID",
      "value": "1"
    }
  ]
}
\`\`\`

## Доступ к метаданным

После успешной загрузки, метаданные доступны по ссылке:

```
https://gateway.pinata.cloud/ipfs/{ipfsHash}
```

Например:
```
https://gateway.pinata.cloud/ipfs/QmX7Zd9K8kF3mN2pQ1rV5tYhU6wS7jL9xB4cA8fG2eH1iJ
```

## Проверка загрузки

1. После минтинга вы увидите алерт с информацией:
   - Token ID
   - IPFS Hash
   - URL для просмотра метаданных
2. Перейдите по URL, чтобы увидеть JSON метаданные
3. В панели Pinata ([https://app.pinata.cloud/pinmanager](https://app.pinata.cloud/pinmanager)) вы увидите загруженные файлы

## Возможные проблемы

### Ошибка "PINATA_JWT not configured"
- Убедитесь, что файл `.env.local` создан и содержит корректный JWT токен
- Перезапустите сервер разработки после изменения `.env.local`

### Ошибка при загрузке на Pinata
- Проверьте, что JWT токен действителен
- Убедитесь, что у ключа есть права `pinJSONToIPFS`
- Проверьте квоту на вашем аккаунте Pinata (бесплатный план: 1GB)

## Дополнительно

### Использование собственного Gateway
Если у вас есть dedicated gateway от Pinata:

\`\`\`env
PINATA_JWT=your_jwt_token
PINATA_GATEWAY=your-gateway.mypinata.cloud
\`\`\`

### Интеграция с контрактом
Если вы хотите сохранить IPFS URL в контракте, добавьте в контракт функцию:

\`\`\`solidity
mapping(uint256 => string) public tokenURIs;

function setTokenURI(uint256 tokenId, string memory uri) public onlyOwner {
    tokenURIs[tokenId] = uri;
}
\`\`\`

И вызывайте её после загрузки на Pinata.
