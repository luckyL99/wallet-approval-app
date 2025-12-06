import '@rainbow-me/rainbowkit/styles.css';
import { WagmiProvider } from 'wagmi';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { config } from './config/wagmi';
import { WalletConnect } from './components/WalletConnect';
import { ApprovalManager } from './components/ApprovalManager';
import './App.css';

const queryClient = new QueryClient();

function App() {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          <div className="app">
            <header className="app-header">
              <h1>ERC20 授权管理工具</h1>
              <p className="subtitle">管理 USDT 对 Opinion Conditional Tokens 的授权</p>
            </header>

            <main className="app-main">
              <WalletConnect />
              <ApprovalManager />
            </main>

            <footer className="app-footer">
              <p>BNB Chain 网络 | USDT 代币授权管理</p>
            </footer>
          </div>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

export default App;
