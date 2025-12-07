import React, { useState, useEffect } from 'react';
import { WagmiConfig, createConfig, useAccount } from 'wagmi';
import { bsc } from 'wagmi/chains';
import { createPublicClient, http, parseUnits, formatUnits, encodeFunctionData } from 'viem';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import '@rainbow-me/rainbowkit/styles.css';
import { getDefaultConfig, RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// 合约地址
const OPINION_TOKEN_ADDRESS = '0xAD1a38cEc043e70E83a3eC30443dB285ED10D774';
const USDT_ADDRESS = '0x55d398326f99059ff775485246999027b3197955';

// ERC20 ABI
const ERC20_ABI = [
  {
    constant: true,
    inputs: [
      { name: '_owner', type: 'address' },
      { name: '_spender', type: 'address' }
    ],
    name: 'allowance',
    outputs: [{ name: '', type: 'uint256' }],
    type: 'function'
  },
  {
    constant: false,
    inputs: [
      { name: '_spender', type: 'address' },
      { name: '_value', type: 'uint256' }
    ],
    name: 'approve',
    outputs: [{ name: '', type: 'bool' }],
    type: 'function'
  },
  {
    constant: true,
    inputs: [{ name: '_owner', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: 'balance', type: 'uint256' }],
    type: 'function'
  },
  {
    constant: true,
    inputs: [],
    name: 'decimals',
    outputs: [{ name: '', type: 'uint8' }],
    type: 'function'
  }
];

// Wagmi 配置
const config = getDefaultConfig({
  appName: 'Wallet Login App',
  projectId: 'YOUR_WALLETCONNECT_PROJECT_ID', // 需要从 https://cloud.walletconnect.com 获取
  chains: [bsc],
});

// 创建 QueryClient 实例
const queryClient = new QueryClient();

// 主要的钱包和授权组件
function WalletAndApproval() {
  const { address, isConnected } = useAccount();
  const [balance, setBalance] = useState('0');
  const [allowance, setAllowance] = useState('0');
  const [approveAmount, setApproveAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [txHash, setTxHash] = useState('');

  // 创建公共客户端用于读取数据
  const publicClient = createPublicClient({
    chain: bsc,
    transport: http('https://bsc-dataseed.binance.org/')
  });

  // 获取余额和授权额度
  useEffect(() => {
    if (isConnected && address) {
      fetchBalanceAndAllowance();
    } else {
      // 重置状态
      setBalance('0');
      setAllowance('0');
      setError('');
      setTxHash('');
    }
  }, [isConnected, address]);

  const fetchBalanceAndAllowance = async () => {
    try {
      setError('');
      
      // 获取 USDT 余额
      const balanceResult = await publicClient.readContract({
        address: USDT_ADDRESS,
        abi: ERC20_ABI,
        functionName: 'balanceOf',
        args: [address]
      });

      // 获取授权额度
      const allowanceResult = await publicClient.readContract({
        address: USDT_ADDRESS,
        abi: ERC20_ABI,
        functionName: 'allowance',
        args: [address, OPINION_TOKEN_ADDRESS]
      });

      // USDT 在 BSC 上是 18 decimals
      setBalance(formatUnits(balanceResult, 18));
      setAllowance(formatUnits(allowanceResult, 18));
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('获取数据失败，请确保连接到 BNB Chain 网络');
    }
  };

  // 授权函数
  const handleApprove = async () => {
    // 验证输入
    if (!approveAmount || parseFloat(approveAmount) <= 0) {
      setError('请输入有效的授权金额');
      return;
    }

    // 检查余额
    if (parseFloat(approveAmount) > parseFloat(balance)) {
      setError('授权金额不能大于余额');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setTxHash('');

      // 检查 ethereum provider
      if (!window.ethereum) {
        throw new Error('请安装 MetaMask 或其他钱包扩展');
      }

      // 将金额转换为 wei
      const amountInWei = parseUnits(approveAmount, 18);

      // 编码函数调用
      const data = encodeFunctionData({
        abi: ERC20_ABI,
        functionName: 'approve',
        args: [OPINION_TOKEN_ADDRESS, amountInWei]
      });

      // 发送交易
      const hash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [{
          from: address,
          to: USDT_ADDRESS,
          data: data,
          gas: '0x15F90' // 90000 gas limit
        }]
      });

      setTxHash(hash);
      
      // 等待交易确认
      console.log('等待交易确认...');
      await publicClient.waitForTransactionReceipt({ 
        hash: hash,
        confirmations: 1
      });
      
      // 刷新数据
      await fetchBalanceAndAllowance();
      setApproveAmount('');
      alert('授权成功！');
    } catch (err) {
      console.error('Approve error:', err);
      
      // 处理用户拒绝交易
      if (err.code === 4001 || err.message.includes('User denied')) {
        setError('用户取消了交易');
      } else if (err.message.includes('insufficient funds')) {
        setError('Gas 费用不足');
      } else {
        setError('授权失败: ' + (err.message || '未知错误'));
      }
    } finally {
      setLoading(false);
    }
  };

  // 未连接钱包的界面
  if (!isConnected) {
    return (
      <div style={styles.container}>
        <div style={styles.welcomeSection}>
          <h1>欢迎使用钱包授权管理</h1>
          <p style={styles.welcomeText}>
            连接钱包以管理您的 USDT 授权
          </p>
          <div style={styles.connectButtonWrapper}>
            <ConnectButton />
          </div>
          <div style={styles.infoBox}>
            <h3>功能说明：</h3>
            <ul style={styles.featureList}>
              <li>查看 USDT 余额</li>
              <li>查看当前授权额度</li>
              <li>授权 USDT 给智能合约使用</li>
            </ul>
            <p style={styles.noteText}>
              <strong>注意：</strong>请确保连接到 BNB Chain (BSC) 网络
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h1>钱包授权管理</h1>
      
      <div style={styles.section}>
        <h3>📱 钱包信息</h3>
        <div style={styles.infoRow}>
          <span style={styles.label}>地址:</span>
          <span style={styles.value}>{address?.slice(0, 6)}...{address?.slice(-4)}</span>
        </div>
        <div style={styles.infoRow}>
          <span style={styles.label}>USDT 余额:</span>
          <span style={styles.value}>{parseFloat(balance).toFixed(6)} USDT</span>
        </div>
        <div style={styles.infoRow}>
          <span style={styles.label}>当前授权:</span>
          <span style={styles.value}>{parseFloat(allowance).toFixed(6)} USDT</span>
        </div>
        <button 
          onClick={fetchBalanceAndAllowance} 
          style={styles.refreshButton}
          disabled={loading}
        >
          🔄 刷新数据
        </button>
      </div>

      <div style={styles.section}>
        <h3>✅ 授权 USDT</h3>
        <p style={styles.contractInfo}>
          授权给合约:<br/>
          <code style={styles.addressCode}>{OPINION_TOKEN_ADDRESS}</code>
        </p>
        <div style={styles.inputGroup}>
          <input
            type="number"
            value={approveAmount}
            onChange={(e) => setApproveAmount(e.target.value)}
            placeholder="输入授权金额"
            style={styles.input}
            disabled={loading}
            step="0.000001"
            min="0"
          />
          <button 
            onClick={handleApprove} 
            disabled={loading || !approveAmount}
            style={styles.approveButton}
          >
            {loading ? '⏳ 授权中...' : '授权'}
          </button>
        </div>
        <button 
          onClick={() => setApproveAmount(balance)}
          style={styles.maxButton}
          disabled={loading}
        >
          使用最大金额
        </button>
        
        <div style={styles.warningBox}>
          <strong>⚠️ 提示：</strong>
          <ul style={styles.tipsList}>
            <li>授权前请确认合约地址</li>
            <li>授权后合约可以使用您的 USDT</li>
            <li>建议只授权需要使用的数量</li>
          </ul>
        </div>
      </div>

      {error && (
        <div style={styles.errorBox}>
          <strong>❌ 错误</strong>
          <p>{error}</p>
        </div>
      )}

      {txHash && (
        <div style={styles.successBox}>
          <strong>✅ 交易已提交</strong>
          <p style={styles.txHash}>
            交易哈希: {txHash.slice(0, 10)}...{txHash.slice(-8)}
          </p>
          <a 
            href={`https://bscscan.com/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            style={styles.link}
          >
            在 BscScan 上查看 →
          </a>
        </div>
      )}

      <div style={styles.section}>
        <ConnectButton />
      </div>
    </div>
  );
}

// 主应用组件
function App() {
  return (
    <WagmiConfig config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          <WalletAndApproval />
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiConfig>
  );
}

// 样式定义
const styles = {
  container: {
    maxWidth: '700px',
    margin: '30px auto',
    padding: '20px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  },
  welcomeSection: {
    textAlign: 'center',
    padding: '40px 20px'
  },
  welcomeText: {
    fontSize: '18px',
    color: '#666',
    marginBottom: '30px'
  },
  connectButtonWrapper: {
    marginBottom: '40px'
  },
  infoBox: {
    backgroundColor: '#f8f9fa',
    padding: '20px',
    borderRadius: '8px',
    textAlign: 'left',
    marginTop: '20px'
  },
  featureList: {
    lineHeight: '2',
    color: '#333'
  },
  noteText: {
    marginTop: '15px',
    color: '#666',
    fontSize: '14px'
  },
  section: {
    backgroundColor: '#ffffff',
    padding: '25px',
    borderRadius: '12px',
    marginBottom: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    border: '1px solid #e0e0e0'
  },
  infoRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '12px 0',
    borderBottom: '1px solid #f0f0f0'
  },
  label: {
    fontWeight: '600',
    color: '#555'
  },
  value: {
    color: '#333',
    fontFamily: 'monospace'
  },
  inputGroup: {
    display: 'flex',
    gap: '10px',
    marginBottom: '15px'
  },
  input: {
    flex: 1,
    padding: '12px 15px',
    fontSize: '16px',
    borderRadius: '8px',
    border: '2px solid #e0e0e0',
    outline: 'none',
    transition: 'border-color 0.3s'
  },
  approveButton: {
    padding: '12px 30px',
    fontSize: '16px',
    fontWeight: '600',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#0066ff',
    color: 'white',
    cursor: 'pointer',
    transition: 'background-color 0.3s',
    whiteSpace: 'nowrap'
  },
  maxButton: {
    padding: '10px 20px',
    fontSize: '14px',
    borderRadius: '6px',
    border: '2px solid #0066ff',
    backgroundColor: 'white',
    color: '#0066ff',
    cursor: 'pointer',
    marginBottom: '20px',
    transition: 'all 0.3s'
  },
  refreshButton: {
    padding: '10px 20px',
    fontSize: '14px',
    borderRadius: '6px',
    border: 'none',
    backgroundColor: '#f0f0f0',
    cursor: 'pointer',
    marginTop: '15px',
    transition: 'background-color 0.3s'
  },
  contractInfo: {
    fontSize: '13px',
    color: '#666',
    marginBottom: '15px',
    lineHeight: '1.6'
  },
  addressCode: {
    backgroundColor: '#f5f5f5',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '12px',
    wordBreak: 'break-all',
    display: 'inline-block',
    marginTop: '5px'
  },
  warningBox: {
    backgroundColor: '#fff8e6',
    padding: '15px',
    borderRadius: '8px',
    border: '1px solid #ffd700',
    fontSize: '14px',
    color: '#856404'
  },
  tipsList: {
    margin: '10px 0 0 0',
    paddingLeft: '20px',
    lineHeight: '1.8'
  },
  errorBox: {
    backgroundColor: '#ffe6e6',
    padding: '20px',
    borderRadius: '8px',
    color: '#cc0000',
    marginBottom: '20px',
    border: '1px solid #ffcccc'
  },
  successBox: {
    backgroundColor: '#e6ffe6',
    padding: '20px',
    borderRadius: '8px',
    color: '#006600',
    marginBottom: '20px',
    border: '1px solid #ccffcc'
  },
  txHash: {
    fontFamily: 'monospace',
    fontSize: '13px',
    marginTop: '10px',
    wordBreak: 'break-all'
  },
  link: {
    color: '#0066ff',
    textDecoration: 'none',
    fontWeight: '600',
    display: 'inline-block',
    marginTop: '10px'
  }
};

export default App;