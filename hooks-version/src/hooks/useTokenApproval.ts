import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseUnits } from 'viem';
import { ERC20_ABI } from '../constants/contracts';
import { useState, useCallback } from 'react';

interface UseTokenApprovalParams {
  tokenAddress: `0x${string}`;
  spenderAddress: `0x${string}`;
  decimals?: number;
}

interface UseTokenApprovalReturn {
  approve: (amount: string) => Promise<void>;
  approveMax: () => Promise<void>;
  isApproving: boolean;
  isConfirming: boolean;
  isSuccess: boolean;
  error: Error | null;
  txHash: `0x${string}` | undefined;
  reset: () => void;
}

/**
 * ERC20 代币授权 Hook
 * @param tokenAddress - ERC20 代币合约地址
 * @param spenderAddress - 被授权的合约地址
 * @param decimals - 代币精度（默认 18）
 */
export function useTokenApproval({
  tokenAddress,
  spenderAddress,
  decimals = 18,
}: UseTokenApprovalParams): UseTokenApprovalReturn {
  const [localError, setLocalError] = useState<Error | null>(null);

  const {
    writeContract,
    data: hash,
    isPending: isApproving,
    error: writeError,
    reset: resetWrite,
  } = useWriteContract();

  const {
    isLoading: isConfirming,
    isSuccess,
    error: confirmError,
  } = useWaitForTransactionReceipt({
    hash,
  });

  // 授权指定数量
  const approve = useCallback(
    async (amount: string) => {
      try {
        setLocalError(null);

        // 验证输入
        if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
          throw new Error('请输入有效的授权数量');
        }

        // 转换为 wei
        const amountInWei = parseUnits(amount, decimals);

        writeContract({
          address: tokenAddress,
          abi: ERC20_ABI,
          functionName: 'approve',
          args: [spenderAddress, amountInWei],
        });
      } catch (error) {
        const err = error as Error;
        setLocalError(err);
        throw err;
      }
    },
    [tokenAddress, spenderAddress, decimals, writeContract]
  );

  // 授权最大值（2^256 - 1）
  const approveMax = useCallback(async () => {
    try {
      setLocalError(null);

      // 最大 uint256 值
      const maxUint256 = BigInt(
        '115792089237316195423570985008687907853269984665640564039457584007913129639935'
      );
      writeContract({
        address: tokenAddress,
        abi: ERC20_ABI,
        functionName: 'approve',
        args: [spenderAddress, maxUint256],
      });
    } catch (error) {
      const err = error as Error;
      setLocalError(err);
      throw err;
    }
  }, [tokenAddress, spenderAddress, writeContract]);

  // 重置状态
  const reset = useCallback(() => {
    setLocalError(null);
    resetWrite();
  }, [resetWrite]);

  // 合并错误
  const error = localError || writeError || confirmError || null;

  return {
    approve,
    approveMax,
    isApproving,
    isConfirming,
    isSuccess,
    error,
    txHash: hash,
    reset,
  };
}
