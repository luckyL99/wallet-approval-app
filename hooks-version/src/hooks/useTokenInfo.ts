import { useReadContract, useAccount } from 'wagmi';
import { formatUnits } from 'viem';
import { ERC20_ABI } from '../constants/contracts';

interface UseTokenInfoParams {
  tokenAddress: `0x${string}`;
  enabled?: boolean;
}

interface UseTokenInfoReturn {
  symbol: string | undefined;
  decimals: number | undefined;
  balance: bigint | undefined;
  balanceFormatted: string;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

/**
 * 查询 ERC20 代币的基本信息
 * @param tokenAddress - ERC20 代币合约地址
 * @param enabled - 是否启用查询
 */
export function useTokenInfo({
  tokenAddress,
  enabled = true,
}: UseTokenInfoParams): UseTokenInfoReturn {
  const { address: userAddress } = useAccount();

  // 查询代币符号
  const { data: symbol, isLoading: symbolLoading } = useReadContract({
    address: tokenAddress,
    abi: ERC20_ABI,
    functionName: 'symbol',
    query: {
      enabled,
    },
  });

  // 查询代币精度
  const { data: decimals, isLoading: decimalsLoading } = useReadContract({
    address: tokenAddress,
    abi: ERC20_ABI,
    functionName: 'decimals',
    query: {
      enabled,
    },
  });

  // 查询用户余额
  const {
    data: balance,
    isLoading: balanceLoading,
    isError,
    refetch,
  } = useReadContract({
    address: tokenAddress,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: userAddress ? [userAddress] : undefined,
    query: {
      enabled: enabled && !!userAddress,
      refetchInterval: 10000, // 每 10 秒刷新
    },
  });

  // 格式化余额
  const balanceFormatted =
    balance !== undefined && decimals !== undefined
      ? formatUnits(balance, decimals)
      : '0';

  const isLoading = symbolLoading || decimalsLoading || balanceLoading;

  return {
    symbol,
    decimals,
    balance,
    balanceFormatted,
    isLoading,
    isError,
    refetch,
  };
}
