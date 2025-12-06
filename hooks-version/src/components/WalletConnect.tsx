import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount, useDisconnect } from 'wagmi';

export function WalletConnect() {
  const { isConnected, address, chain } = useAccount();
  const { disconnect } = useDisconnect();

  return (
    <div className="wallet-connect">
      <div className="wallet-info">
        {isConnected ? (
          <div className="connected-info">
            <div className="address-display">
              <span className="label">已连接地址:</span>
              <span className="address">{address}</span>
            </div>
            {chain && (
              <div className="chain-display">
                <span className="label">网络:</span>
                <span className="chain">{chain.name}</span>
              </div>
            )}
            {chain?.id !== 56 && (
              <div className="warning">
                ⚠️ 请切换到 BNB Chain 网络
              </div>
            )}
          </div>
        ) : (
          <div className="not-connected">
            <p>请先连接钱包以使用授权功能</p>
          </div>
        )}
      </div>
      <div className="connect-button-wrapper">
        <ConnectButton />
      </div>
    </div>
  );
}
