import { ethers } from 'ethers';

const PINATA_API_KEY = process.env.REACT_APP_PINATA_API_KEY;
const PINATA_SECRET = process.env.REACT_APP_PINATA_SECRET_KEY;
const IPFS_GATEWAY = 'https://gateway.pinata.cloud/ipfs';

export function hashCID(cid) {
  if (!cid || typeof cid !== 'string') {
    throw new Error('Invalid CID');
  }
  return ethers.utils.keccak256(ethers.utils.toUtf8Bytes(cid));
}

export async function uploadToIPFS(file) {
  if (!PINATA_API_KEY || !PINATA_SECRET) {
    throw new Error('Pinata keys missing');
  }

  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
    method: 'POST',
    headers: {
      pinata_api_key: PINATA_API_KEY,
      pinata_secret_api_key: PINATA_SECRET,
    },
    body: formData,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Pinata ${response.status}: ${text}`);
  }

  const data = await response.json();
  if (!data.IpfsHash) throw new Error('No IpfsHash');

  return { cid: data.IpfsHash, hash: hashCID(data.IpfsHash) };
}

export async function uploadJSONToIPFS(json) {
  if (!PINATA_API_KEY || !PINATA_SECRET) {
    throw new Error('Pinata keys missing');
  }

  const response = await fetch('https://api.pinata.cloud/pinning/pinJSONToIPFS', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      pinata_api_key: PINATA_API_KEY,
      pinata_secret_api_key: PINATA_SECRET,
    },
    body: JSON.stringify({
      pinataContent: json,
      pinataMetadata: { name: `p2ptradex-${Date.now()}` },
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Pinata JSON ${response.status}: ${text}`);
  }

  const data = await response.json();
  if (!data.IpfsHash) throw new Error('No IpfsHash');

  return { cid: data.IpfsHash, hash: hashCID(data.IpfsHash) };
}

export async function fetchMetadataImage(metadataCid) {
  try {
    const url = getIPFSUrl(metadataCid);
    if (!url) return null;
    
    const response = await fetch(url);
    if (!response.ok) return null;
    
    const metadata = await response.json();
    const imageField = metadata.image || metadata.image_url;
    if (!imageField) return null;
    
    if (imageField.startsWith('ipfs://')) {
      return imageField.replace('ipfs://', '');
    }
    return imageField;
  } catch (error) {
    console.error('fetchMetadataImage failed:', error);
    return null;
  }
}

export function getIPFSUrl(cid) {
  if (!cid || typeof cid !== 'string') return null;
  return `${IPFS_GATEWAY}/${cid.trim()}`;
}