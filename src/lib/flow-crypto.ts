import crypto from "crypto";

let cachedPrivateKey: crypto.KeyObject | null = null;
let lastRawKey: string = "";

/**
 * Parsea y sanitiza una clave privada PEM eliminando comillas y formateando saltos de línea
 */
function parsePrivateKey(rawKey: string): crypto.KeyObject {
  if (cachedPrivateKey && lastRawKey === rawKey) {
    return cachedPrivateKey;
  }

  let clean = rawKey.trim();
  while (
    (clean.startsWith('"') && clean.endsWith('"')) ||
    (clean.startsWith("'") && clean.endsWith("'"))
  ) {
    clean = clean.slice(1, -1).trim();
  }
  clean = clean.replace(/\\n/g, "\n").replace(/\r/g, "");

  cachedPrivateKey = crypto.createPrivateKey({
    key: clean,
    format: "pem",
  });
  lastRawKey = rawKey;

  return cachedPrivateKey;
}

/**
 * Desencripta el payload enviado por WhatsApp Flows
 */
export function decryptFlowRequest(
  body: {
    encrypted_flow_data: string;
    encrypted_aes_key: string;
    initial_vector: string;
  },
  privateKeyPem: string
) {
  const privateKey = parsePrivateKey(privateKeyPem);

  const encryptedAesKeyBuffer = Buffer.from(body.encrypted_aes_key, "base64");
  const decryptedAesKey = crypto.privateDecrypt(
    {
      key: privateKey,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
      oaepHash: "sha256",
    },
    encryptedAesKeyBuffer
  );

  const initialVectorBuffer = Buffer.from(body.initial_vector, "base64");
  const encryptedFlowDataBuffer = Buffer.from(body.encrypted_flow_data, "base64");

  const authTag = encryptedFlowDataBuffer.subarray(
    encryptedFlowDataBuffer.length - 16
  );
  const cipherText = encryptedFlowDataBuffer.subarray(
    0,
    encryptedFlowDataBuffer.length - 16
  );

  const decipher = crypto.createDecipheriv(
    "aes-128-gcm",
    decryptedAesKey,
    initialVectorBuffer
  );
  decipher.setAuthTag(authTag);

  const decryptedJsonString = Buffer.concat([
    decipher.update(cipherText),
    decipher.final(),
  ]).toString("utf-8");

  return {
    decryptedData: JSON.parse(decryptedJsonString),
    aesKey: decryptedAesKey,
    initialVector: initialVectorBuffer,
  };
}

/**
 * Encripta la respuesta que se devuelve a WhatsApp Flows
 */
export function encryptFlowResponse(
  responseObj: any,
  aesKey: Buffer,
  initialVector: Buffer
) {
  const flippedIv = Buffer.from(initialVector);
  for (let i = 0; i < flippedIv.length; i++) {
    flippedIv[i] = ~flippedIv[i];
  }

  const cipher = crypto.createCipheriv("aes-128-gcm", aesKey, flippedIv);
  const responseBuffer = Buffer.from(JSON.stringify(responseObj), "utf-8");

  const encrypted = Buffer.concat([
    cipher.update(responseBuffer),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  const finalBuffer = Buffer.concat([encrypted, authTag]);
  return finalBuffer.toString("base64");
}
