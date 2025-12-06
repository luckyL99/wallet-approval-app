import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { bsc } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'ERC20 Approval Manager',
  projectId: 'YOUR_WALLETCONNECT_PROJECT_ID', // 需要在 WalletConnect Cloud 注册获取
  chains: [bsc],
  ssr: false,
});
