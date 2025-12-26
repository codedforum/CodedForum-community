import { create } from 'ipfs-http-client';

// Configure IPFS client
// Using Infura IPFS gateway (you can replace with your own IPFS node)
const projectId = 'YOUR_INFURA_PROJECT_ID';
const projectSecret = 'YOUR_INFURA_PROJECT_SECRET';
const auth = 'Basic ' + btoa(projectId + ':' + projectSecret);

let ipfsClient;

try {
  ipfsClient = create({
    host: 'ipfs.infura.io',
    port: 5001,
    protocol: 'https',
    headers: {
      authorization: auth,
    },
  });
} catch (error) {
  console.error('IPFS client initialization failed:', error);
}

/**
 * Upload text content to IPFS
 * @param {string} content - The content to upload
 * @returns {Promise<string>} - IPFS hash
 */
export const uploadToIPFS = async (content) => {
  if (!ipfsClient) {
    console.warn('IPFS client not initialized');
    return null;
  }

  try {
    const result = await ipfsClient.add(content);
    return result.path; // Returns the IPFS hash
  } catch (error) {
    console.error('Error uploading to IPFS:', error);
    throw error;
  }
};

/**
 * Retrieve content from IPFS
 * @param {string} hash - IPFS hash
 * @returns {Promise<string>} - Retrieved content
 */
export const getFromIPFS = async (hash) => {
  if (!ipfsClient) {
    console.warn('IPFS client not initialized');
    return null;
  }

  try {
    const chunks = [];
    for await (const chunk of ipfsClient.cat(hash)) {
      chunks.push(chunk);
    }
    const content = Buffer.concat(chunks).toString();
    return content;
  } catch (error) {
    console.error('Error retrieving from IPFS:', error);
    throw error;
  }
};

/**
 * Upload file to IPFS
 * @param {File} file - File to upload
 * @returns {Promise<string>} - IPFS hash
 */
export const uploadFileToIPFS = async (file) => {
  if (!ipfsClient) {
    console.warn('IPFS client not initialized');
    return null;
  }

  try {
    const result = await ipfsClient.add(file);
    return result.path;
  } catch (error) {
    console.error('Error uploading file to IPFS:', error);
    throw error;
  }
};

/**
 * Get IPFS gateway URL for a hash
 * @param {string} hash - IPFS hash
 * @returns {string} - Gateway URL
 */
export const getIPFSUrl = (hash) => {
  return `https://ipfs.io/ipfs/${hash}`;
};

export default {
  uploadToIPFS,
  getFromIPFS,
  uploadFileToIPFS,
  getIPFSUrl
};
