# ERC20 授权管理工具

基于 React + Wagmi + Viem + RainbowKit 的 ERC20 代币授权管理应用。

## 功能特性

✅ 钱包连接（使用 RainbowKit）
✅ 查询 ERC20 代币授权额度
✅ 设置指定数量的授权
✅ 无限授权功能
✅ 实时余额查询
✅ 交易状态跟踪
✅ 完善的错误处理

## 技术栈

- **React** - UI 框架
- **TypeScript** - 类型安全
- **Wagmi** - React Hooks for Ethereum
- **Viem** - TypeScript Ethereum 库
- **RainbowKit** - 钱包连接 UI
- **TanStack Query** - 数据获取和缓存

## 项目结构

```
src/
├── config/
│   └── wagmi.ts              # Wagmi 配置
├── constants/
│   └── contracts.ts          # 合约地址和 ABI
├── hooks/
│   ├── useAllowance.ts       # 查询授权额度 Hook
│   ├── useTokenApproval.ts   # 授权功能 Hook
│   └── useTokenInfo.ts       # 代币信息 Hook
├── components/
│   ├── WalletConnect.tsx     # 钱包连接组件
│   └── ApprovalManager.tsx   # 授权管理组件
├── App.tsx                   # 主应用
├── App.css                   # 应用样式
├── main.tsx                  # 入口文件
└── index.css                 # 全局样式
```

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置 WalletConnect Project ID

在 `src/config/wagmi.ts` 中替换 `YOUR_WALLETCONNECT_PROJECT_ID`：

```typescript
export const config = getDefaultConfig({
  appName: 'ERC20 Approval Manager',
  projectId: '你的项目ID', // 在 https://cloud.walletconnect.com/ 注册获取
  chains: [bsc],
  ssr: false,
});
```

### 3. 启动开发服务器

```bash
npm run dev
```

### 4. 构建生产版本

```bash
npm run build
```

## 使用说明

### 基本流程

1. **连接钱包**
   - 点击"Connect Wallet"按钮
   - 选择钱包（MetaMask、WalletConnect 等）
   - 确保连接到 BNB Chain 网络

2. **查看授权额度**
   - 连接钱包后自动显示当前授权额度
   - 可以点击"刷新"按钮手动更新

3. **设置授权**
   - 输入要授权的数量
   - 点击"授权"按钮
   - 在钱包中确认交易
   - 等待交易确认

4. **无限授权**（不推荐）
   - 点击"无限授权"按钮
   - 授权最大额度（2^256 - 1）

5. **取消授权**
   - 输入 0 并点击"授权"
   - 可以完全取消授权

## 自定义 Hooks 说明

### useAllowance

查询 ERC20 代币的授权额度。

```typescript
const {
  allowance,          // 原始授权额度（bigint）
  allowanceFormatted, // 格式化的授权额度（string）
  isLoading,         // 是否加载中
  isError,           // 是否有错误
  error,             // 错误信息
  refetch,           // 手动刷新函数
} = useAllowance({
  tokenAddress,      // ERC20 代币地址
  spenderAddress,    // 被授权的合约地址
  enabled,           // 是否启用查询
});
```

### useTokenApproval

执行 ERC20 代币授权操作。

```typescript
const {
  approve,           // 授权指定数量的函数
  approveMax,        // 无限授权函数
  isApproving,       // 是否正在请求钱包确认
  isConfirming,      // 是否正在等待交易确认
  isSuccess,         // 交易是否成功
  error,             // 错误信息
  txHash,            // 交易哈希
  reset,             // 重置状态函数
} = useTokenApproval({
  tokenAddress,      // ERC20 代币地址
  spenderAddress,    // 被授权的合约地址
  decimals,          // 代币精度
});
```

### useTokenInfo

查询 ERC20 代币的基本信息。

```typescript
const {
  symbol,            // 代币符号
  decimals,          // 代币精度
  balance,           // 用户余额（bigint）
  balanceFormatted,  // 格式化的余额（string）
  isLoading,         // 是否加载中
  isError,           // 是否有错误
  refetch,           // 手动刷新函数
} = useTokenInfo({
  tokenAddress,      // ERC20 代币地址
  enabled,           // 是否启用查询
});
```

## 边缘情况处理

✅ 未连接钱包 - 显示提示信息
✅ 错误的网络 - 提示切换到 BNB Chain
✅ 无效输入 - 输入验证和错误提示
✅ 交易失败 - 错误捕获和重试机制
✅ 余额不足 - 在钱包层面处理
✅ Gas 费用估算失败 - 由 Wagmi 自动处理
✅ 网络延迟 - 加载状态显示
✅ 用户拒绝交易 - 错误提示和重试选项

## 合约信息

- **USDT 合约**: 0x55d398326f99059fF775485246999027b3197955
- **被授权合约**: 0xAD1a38cEc043e70E83a3eC30443dB285ED10D774
- **网络**: BNB Chain (Chain ID: 56)

## 注意事项

⚠️ **安全提示**:
- 无限授权存在安全风险，建议只授权需要的数量
- 定期检查和管理授权额度
- 只授权给信任的合约地址

⚠️ **Gas 费用**:
- 每次授权操作需要支付 Gas 费用
- 建议在 Gas 费用较低时进行操作

## 开发建议

### 代码规范

- 使用 TypeScript 确保类型安全
- 封装可复用的 Hooks
- 处理所有可能的错误情况
- 添加适当的加载状态

### 性能优化

- 使用 TanStack Query 的缓存机制
- 适当的数据刷新间隔
- 避免不必要的重新渲染

### 用户体验

- 清晰的状态提示
- 友好的错误信息
- 流畅的交互动画
- 响应式设计

## License

MIT
