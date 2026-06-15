import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { CONTRACT_ABI, CONTRACT_ADDRESS } from '../utils/contract';

const Web3Context = createContext();

const HARDHAT_CHAIN_ID = 1337;
const HARDHAT_CHAIN_ID_HEX = '0x539';

export function Web3Provider({ children }) {
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState('0');
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [chainId, setChainId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isWrongNetwork, setIsWrongNetwork] = useState(false);

  const switchToHardhat = useCallback(async () => {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: HARDHAT_CHAIN_ID_HEX }],
      });
      return true;
    } catch (switchError) {
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: HARDHAT_CHAIN_ID_HEX,
              chainName: 'Hardhat Local',
              rpcUrls: ['http://127.0.0.1:8545'],
              nativeCurrency: {
                name: 'ETH',
                symbol: 'ETH',
                decimals: 18,
              },
            }],
          });
          return true;
        } catch (addError) {
          console.error('Failed to add Hardhat network:', addError);
          alert('Failed to add Hardhat network. Please add it manually in MetaMask.');
          return false;
        }
      }
      console.error('Failed to switch network:', switchError);
      return false;
    }
  }, []);

  const validateNetwork = useCallback(async (currentChainId) => {
    const isHardhat = currentChainId === HARDHAT_CHAIN_ID;
    setIsWrongNetwork(!isHardhat);
    return isHardhat;
  }, []);

  const connectWallet = useCallback(async () => {
    try {
      setLoading(true);

      if (!window.ethereum) {
        alert('Please install MetaMask!');
        return;
      }

      const provider = new ethers.providers.Web3Provider(window.ethereum);
      await provider.send('eth_requestAccounts', []);

      const network = await provider.getNetwork();
      const currentChainId = network.chainId;

      // Validate network FIRST before creating contract
      const isValidNetwork = await validateNetwork(currentChainId);

      if (!isValidNetwork) {
        const switched = await switchToHardhat();
        if (!switched) {
          setLoading(false);
          return;
        }
        // After switching, reload to get fresh provider on correct network
        window.location.reload();
        return;
      }

      const signer = provider.getSigner();
      const account = await signer.getAddress();
      const balance = await provider.getBalance(account);

      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

      setProvider(provider);
      setSigner(signer);
      setAccount(account);
      setBalance(ethers.utils.formatEther(balance));
      setContract(contract);
      setIsConnected(true);
      setChainId(currentChainId);
      setIsWrongNetwork(false);

      localStorage.setItem('walletConnected', 'true');
    } catch (error) {
      console.error('Connection error:', error);
    } finally {
      setLoading(false);
    }
  }, [validateNetwork, switchToHardhat]);

  const disconnectWallet = useCallback(() => {
    setAccount(null);
    setBalance('0');
    setProvider(null);
    setSigner(null);
    setContract(null);
    setIsConnected(false);
    setChainId(null);
    setIsWrongNetwork(false);
    localStorage.removeItem('walletConnected');
  }, []);

  useEffect(() => {
    const autoConnect = async () => {
      if (localStorage.getItem('walletConnected') === 'true' && window.ethereum) {
        try {
          const provider = new ethers.providers.Web3Provider(window.ethereum);
          const accounts = await provider.listAccounts();
          if (accounts.length > 0) {
            await connectWallet();
          }
        } catch (error) {
          console.error('Auto-connect failed:', error);
        }
      }
    };
    autoConnect();
  }, [connectWallet]);

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length === 0) {
          disconnectWallet();
        } else {
          connectWallet();
        }
      });

      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeAllListeners();
      }
    };
  }, [connectWallet, disconnectWallet]);

  const refreshBalance = useCallback(async () => {
    if (provider && account) {
      const bal = await provider.getBalance(account);
      setBalance(ethers.utils.formatEther(bal));
    }
  }, [provider, account]);

  return (
    <Web3Context.Provider value={{
      account,
      balance,
      provider,
      signer,
      contract,
      isConnected,
      chainId,
      loading,
      isWrongNetwork,
      connectWallet,
      disconnectWallet,
      refreshBalance,
      switchToHardhat
    }}>
      {children}
    </Web3Context.Provider>
  );
}

export const useWeb3 = () => useContext(Web3Context);