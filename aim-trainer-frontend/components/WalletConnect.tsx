"use client";

import { useWallet } from "@/hooks/wallet/useWallet";
import { useEip6963 } from "@/hooks/wallet/useEip6963";

interface WalletConnectProps {
  onClose?: () => void;
}

export function WalletConnect({ onClose }: WalletConnectProps) {
  const { connect, isConnecting, error } = useWallet();
  const providers = useEip6963();

  const handleConnect = async (providerUuid: string) => {
    try {
      await connect(providerUuid);
      if (onClose) onClose();
    } catch (err) {
      console.error("Failed to connect:", err);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-surface border border-border rounded-lg max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Connect Wallet</h2>
          {onClose && (
            <button
              onClick={onClose}
              className="text-2xl hover:text-primary transition-colors"
            >
              ×
            </button>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-error bg-opacity-10 border border-error rounded-lg">
            <p className="text-sm text-error">{error.message}</p>
          </div>
        )}

        <div className="space-y-3">
          {providers.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-textSecondary mb-4">
                No wallet providers detected
              </p>
              <p className="text-sm text-textSecondary">
                Please install a Web3 wallet like MetaMask
              </p>
            </div>
          ) : (
            providers.map((provider) => (
              <button
                key={provider.info.uuid}
                onClick={() => handleConnect(provider.info.uuid)}
                disabled={isConnecting}
                className="w-full flex items-center space-x-4 p-4 border border-border rounded-lg hover:border-primary transition-colors disabled:opacity-50"
              >
                {provider.info.icon && (
                  <img
                    src={provider.info.icon}
                    alt={provider.info.name}
                    className="w-8 h-8"
                  />
                )}
                <span className="font-medium">{provider.info.name}</span>
              </button>
            ))
          )}
        </div>

        {isConnecting && (
          <div className="mt-4 text-center">
            <p className="text-sm text-textSecondary">Connecting...</p>
          </div>
        )}
      </div>
    </div>
  );
}

