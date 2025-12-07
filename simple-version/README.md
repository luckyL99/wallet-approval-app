# 钱包登录与 ERC20 授权管理

这是一个简单的 React 应用，实现了钱包连接和 ERC20 代币授权功能。

## 功能特点

- ✅ 使用 RainbowKit 实现钱包连接（支持 MetaMask, WalletConnect 等）
- ✅ 查看 USDT 余额
- ✅ 查看当前授权额度
- ✅ 授权 USDT 给指定智能合约
- ✅ 实时交易状态追踪
- ✅ 错误处理和用户友好的提示

## 技术栈

- React 18
- Wagmi 2.x - 用于与以太坊交互
- Viem - 轻量级以太坊库
- RainbowKit - 钱包连接 UI

## 配置信息

### 合约地址
- **Opinion Conditional Tokens 合约**: `0xAD1a38cEc043e70E83a3eC30443dB285ED10D774`
- **USDT 合约 (BSC)**: `0x55d398326f99059ff775485246999027b3197955`
- **网络**: BNB Smart Chain (BSC)

## 安装步骤

1. 安装依赖：
```bash
npm install
```

2. 获取 WalletConnect Project ID：
   - 访问 https://cloud.walletconnect.com
   - 创建一个新项目
   - 复制 Project ID
   - 在 `src/App.jsx` 中替换 `YOUR_WALLETCONNECT_PROJECT_ID`

3. 启动开发服务器：
```bash
npm start
```

4. 打开浏览器访问 http://localhost:3000

## 使用说明

### 1. 连接钱包
- 点击 "Connect Wallet" 按钮
- 选择您的钱包（MetaMask, WalletConnect, etc）
- 确保切换到 BNB Smart Chain 网络

### 2. 查看余额和授权
- 连接后自动显示 USDT 余额
- 显示当前授权给合约的额度
- 可以点击"刷新数据"按钮更新信息

### 3. 授权 USDT
- 输入想要授权的金额
- 或点击"使用最大金额"按钮授权全部余额
- 点击"授权"按钮
- 在钱包中确认交易
- 等待交易完成

## 边缘场景处理

### 已处理的情况：
1. **未连接钱包**: 显示欢迎页面和连接提示
2. **错误网络**: 提示用户切换到 BSC 网络
3. **余额不足**: 授权金额超过余额时提示错误
4. **无效输入**: 检查输入金额是否有效
5. **用户拒绝交易**: 捕获并友好提示
6. **Gas 费不足**: 提示用户充值 BNB
7. **交易失败**: 显示具体错误信息
8. **网络错误**: 获取数据失败时的错误处理

## 项目结构

```
wallet-login-app/
├── public/
│   └── index.html
├── src/
│   ├── App.jsx         # 主应用组件
│   ├── index.js        # 应用入口
│   └── index.css       # 基础样式
├── package.json
└── README.md
```

## 核心功能实现

### 1. 钱包连接
使用 RainbowKit 提供的 `ConnectButton` 组件，自动处理：
- 多钱包支持
- 网络切换
- 账户信息显示

### 2. 读取链上数据
```javascript
// 读取余额
const balance = await publicClient.readContract({
  address: USDT_ADDRESS,
  abi: ERC20_ABI,
  functionName: 'balanceOf',
  args: [userAddress]
});

// 读取授权额度
const allowance = await publicClient.readContract({
  address: USDT_ADDRESS,
  abi: ERC20_ABI,
  functionName: 'allowance',
  args: [userAddress, spenderAddress]
});
```

### 3. 发送交易
```javascript
// 编码函数调用
const data = encodeFunctionData({
  abi: ERC20_ABI,
  functionName: 'approve',
  args: [spenderAddress, amount]
});

// 发送交易
const hash = await window.ethereum.request({
  method: 'eth_sendTransaction',
  params: [{
    from: userAddress,
    to: tokenAddress,
    data: data
  }]
});

// 等待确认
await publicClient.waitForTransactionReceipt({ hash });
```

## 注意事项

1. **安全提示**：
   - 授权操作会允许合约使用您的代币
   - 请确认合约地址正确
   - 建议只授权需要使用的数量

2. **Gas 费用**：
   - 每次授权需要支付 BNB 作为 Gas 费
   - 确保钱包中有足够的 BNB

3. **网络要求**：
   - 必须连接到 BNB Smart Chain 主网
   - Chain ID: 56

## 可能的改进方向

如果后续需要封装 Hooks，可以考虑：

1. **useERC20Balance** - 获取代币余额
2. **useERC20Allowance** - 获取授权额度
3. **useERC20Approve** - 执行授权操作
4. **useWalletConnection** - 管理钱包连接状态

示例：
```javascript
const { balance, loading, error } = useERC20Balance(tokenAddress);
const { allowance } = useERC20Allowance(tokenAddress, spenderAddress);
const { approve, isApproving } = useERC20Approve(tokenAddress);
```

## 故障排查

### 问题: 无法连接钱包
- 确保已安装 MetaMask 或其他钱包扩展
- 检查钱包是否已解锁

### 问题: 无法获取余额
- 确认已连接到 BSC 网络（Chain ID: 56）
- 检查 RPC 节点是否可用

### 问题: 授权交易失败
- 检查 Gas 费是否充足
- 确认输入金额格式正确
- 查看浏览器控制台的详细错误信息

## 许可证

MIT