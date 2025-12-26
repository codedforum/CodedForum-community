const { create } = require('ipfs-http-client');

// IPFS client configuration
let ipfsClient;

const initIPFS = () => {
  try {
    ipfsClient = create({
      host: process.env.IPFS_HOST || 'ipfs.infura.io',
      port: process.env.IPFS_PORT || 5001,
      protocol: process.env.IPFS_PROTOCOL || 'https',
    });
    console.log('✅ IPFS client initialized');
    return ipfsClient;
  } catch (error) {
    console.error('❌ IPFS initialization failed:', error);
    return null;
  }
};

/**
 * Store data on IPFS
 * @param {string|Buffer} data - Data to store
 * @returns {Promise<string>} - IPFS hash
 */
const storeOnIPFS = async (data) => {
  if (!ipfsClient) {
    ipfsClient = initIPFS();
  }

  if (!ipfsClient) {
    throw new Error('IPFS client not available');
  }

  try {
    const result = await ipfsClient.add(data);
    return result.path;
  } catch (error) {
    console.error('Error storing on IPFS:', error);
    throw error;
  }
};

/**
 * Retrieve data from IPFS
 * @param {string} hash - IPFS hash
 * @returns {Promise<string>} - Retrieved data
 */
const retrieveFromIPFS = async (hash) => {
  if (!ipfsClient) {
    ipfsClient = initIPFS();
  }

  if (!ipfsClient) {
    throw new Error('IPFS client not available');
  }

  try {
    const chunks = [];
    for await (const chunk of ipfsClient.cat(hash)) {
      chunks.push(chunk);
    }
    return Buffer.concat(chunks).toString();
  } catch (error) {
    console.error('Error retrieving from IPFS:', error);
    throw error;
  }
};

module.exports = {
  initIPFS,
  storeOnIPFS,
  retrieveFromIPFS
};
