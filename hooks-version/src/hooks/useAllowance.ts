import { useReadContract, useAccount } from 'wagmi';
import { formatUnits } from 'viem';
import { ERC20_ABI } from '../constants/contracts';

interface UseAllowanceParams {
  tokenAddress: `0x${string}`;
  spenderAddress: `0x${string}`;
  enabled?: boolean;
}

interface UseAllowanceReturn {
  allowance: bigint | undefined;
  allowanceFormatted: string;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => void;
}

/**
 * 查询 ERC20 代币的授权额度
 * @param tokenAddress - ERC20 代币合约地址
 * @param spenderAddress - 被授权的合约地址
 * @param enabled - 是否启用查询
 */
export function useAllowance({
  tokenAddress,
  spenderAddress,
  enabled = true,
}: UseAllowanceParams): UseAllowanceReturn {
  const { address: userAddress } = useAccount();

  // 查询 token decimals
  const { data: decimals } = useReadContract({
    address: tokenAddress,
    abi: ERC20_ABI,
    functionName: 'decimals',
    query: {
      enabled: enabled && !!userAddress,
    },
  });

  // 查询授权额度
  const {
    data: allowance,
    isLoading,
    isError,
    error,
    refetch,
  } = useReadContract({
    address: tokenAddress,
    abi: ERC20_ABI,
    functionName: 'allowance',
    args: userAddress && spenderAddress ? [userAddress, spenderAddress] : undefined,
    query: {
      enabled: enabled && !!userAddress && !!spenderAddress,
      // 每 10 秒自动刷新
      refetchInterval: 10000,
    },
  });

  // 格式化授权额度（根据 decimals）
  const allowanceFormatted =
    allowance !== undefined && decimals !== undefined
      ? formatUnits(allowance, decimals)
      : '0';

  return {
    allowance,
    allowanceFormatted,
    isLoading,
    isError,
    error: error as Error | null,
    refetch,
  };
}
