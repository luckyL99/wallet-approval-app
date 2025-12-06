// ERC20 标准 ABI（只包含需要的方法）
export const ERC20_ABI = [
  {
    constant: true,
    inputs: [
      { name: 'owner', type: 'address' },
      { name: 'spender', type: 'address' },
    ],
    name: 'allowance',
    outputs: [{ name: '', type: 'uint256' }],
    type: 'function',
  },
  {
    constant: false,
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    name: 'approve',
    outputs: [{ name: '', type: 'bool' }],
    type: 'function',
  },
  {
    constant: true,
    inputs: [{ name: 'account', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: '', type: 'uint256' }],
    type: 'function',
  },
  {
    constant: true,
    inputs: [],
    name: 'decimals',
    outputs: [{ name: '', type: 'uint8' }],
    type: 'function',
  },
  {
    constant: true,
    inputs: [],
    name: 'symbol',
    outputs: [{ name: '', type: 'string' }],
    type: 'function',
  },
] as const;

// 合约地址（使用正确的校验和格式）
export const CONTRACTS = {
  // BNB Chain 上的 USDT 地址
  USDT: '0x55d398326f99059fF775485246999027B3197955' as `0x${string}`,
  // Opinion Conditional Tokens 合约地址
  SPENDER: '0xAD1a38cEc043e70E83a3eC30443dB285ED10D774' as `0x${string}`,
} as const;

// 链 ID
export const CHAIN_ID = 56; // BNB Chain
