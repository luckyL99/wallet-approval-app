import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useAllowance } from '../hooks/useAllowance';
import { useTokenApproval } from '../hooks/useTokenApproval';
import { useTokenInfo } from '../hooks/useTokenInfo';
import { CONTRACTS } from '../constants/contracts';

export function ApprovalManager() {
  const { isConnected, chain } = useAccount();
  const [approvalAmount, setApprovalAmount] = useState('');

  // 查询代币信息
  const {
    symbol,
    decimals,
    balanceFormatted,
    isLoading: tokenInfoLoading,
  } = useTokenInfo({
    tokenAddress: CONTRACTS.USDT,
    enabled: isConnected && chain?.id === 56,
  });

  // 查询当前授权额度
  const {
    allowanceFormatted,
    isLoading: allowanceLoading,
    refetch: refetchAllowance,
  } = useAllowance({
    tokenAddress: CONTRACTS.USDT,
    spenderAddress: CONTRACTS.SPENDER,
    enabled: isConnected && chain?.id === 56,
  });

  // 授权功能
  const {
    approve,
    approveMax,
    isApproving,
    isConfirming,
    isSuccess,
    error,
    txHash,
    reset,
  } = useTokenApproval({
    tokenAddress: CONTRACTS.USDT,
    spenderAddress: CONTRACTS.SPENDER,
    decimals: decimals || 18,
  });

  // 处理授权成功
  useEffect(() => {
    if (isSuccess) {
      // 等待一小段时间后刷新授权额度
      const timer = setTimeout(() => {
        refetchAllowance();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isSuccess, refetchAllowance]);

  // 检查是否在正确的网络
  if (!isConnected) {
    return (
      <div className="approval-manager">
        <div className="info-card">
          <p>请先连接钱包</p>
        </div>
      </div>
    );
  }

  if (chain?.id !== 56) {
    return (
      <div className="approval-manager">
        <div className="error-card">
          <p>⚠️ 请切换到 BNB Chain 网络</p>
        </div>
      </div>
    );
  }

  // 处理输入变化
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // 只允许数字和小数点
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setApprovalAmount(value);
    }
  };

  // 处理授权
  const handleApprove = async () => {
    if (!approvalAmount) {
      alert('请输入授权数量');
      return;
    }

    try {
      await approve(approvalAmount);
    } catch (error) {
      console.error('授权失败:', error);
    }
  };

  // 处理最大授权
  const handleApproveMax = async () => {
    try {
      await approveMax();
    } catch (error) {
      console.error('授权失败:', error);
    }
  };

  // 设置为余额
  const setMaxBalance = () => {
    setApprovalAmount(balanceFormatted);
  };

  // 重置状态
  const handleReset = () => {
    reset();
    setApprovalAmount('');
  };

  const isProcessing = isApproving || isConfirming;

  return (
    <div className="approval-manager">
      <h2>ERC20 授权管理</h2>

      {/* 代币信息卡片 */}
      <div className="info-card">
        <h3>代币信息</h3>
        {tokenInfoLoading ? (
          <p>加载中...</p>
        ) : (
          <>
            <div className="info-row">
              <span className="label">代币:</span>
              <span className="value">{symbol || 'USDT'}</span>
            </div>
            <div className="info-row">
              <span className="label">合约地址:</span>
              <span className="value address-value">{CONTRACTS.USDT}</span>
            </div>
            <div className="info-row">
              <span className="label">授权给:</span>
              <span className="value address-value">{CONTRACTS.SPENDER}</span>
            </div>
            <div className="info-row">
              <span className="label">你的余额:</span>
              <span className="value">
                {balanceFormatted} {symbol || 'USDT'}
              </span>
            </div>
          </>
        )}
      </div>

      {/* 当前授权额度 */}
      <div className="allowance-card">
        <h3>当前授权额度</h3>
        {allowanceLoading ? (
          <p>查询中...</p>
        ) : (
          <div className="allowance-display">
            <span className="amount">
              {allowanceFormatted} {symbol || 'USDT'}
            </span>
            <button
              onClick={refetchAllowance}
              className="refresh-button"
              disabled={isProcessing}
            >
              🔄 刷新
            </button>
          </div>
        )}
      </div>

      {/* 授权操作 */}
      <div className="approval-card">
        <h3>设置授权</h3>

        <div className="input-group">
          <label>授权数量:</label>
          <div className="input-wrapper">
            <input
              type="text"
              value={approvalAmount}
              onChange={handleAmountChange}
              placeholder="输入授权数量"
              disabled={isProcessing}
            />
            <button
              onClick={setMaxBalance}
              className="max-button"
              disabled={isProcessing}
            >
              最大
            </button>
          </div>
        </div>

        <div className="button-group">
          <button
            onClick={handleApprove}
            disabled={!approvalAmount || isProcessing}
            className="approve-button"
          >
            {isApproving
              ? '请在钱包中确认...'
              : isConfirming
              ? '交易确认中...'
              : '授权'}
          </button>

          <button
            onClick={handleApproveMax}
            disabled={isProcessing}
            className="approve-max-button"
          >
            {isApproving
              ? '请在钱包中确认...'
              : isConfirming
              ? '交易确认中...'
              : '无限授权'}
          </button>
        </div>

        {/* 状态显示 */}
        {error && (
          <div className="error-message">
            <p>❌ 错误: {error.message}</p>
            <button onClick={handleReset} className="reset-button">
              重试
            </button>
          </div>
        )}

        {isSuccess && (
          <div className="success-message">
            <p>✅ 授权成功!</p>
            {txHash && (
              <a
                href={`https://bscscan.com/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="tx-link"
              >
                查看交易: {txHash.slice(0, 10)}...{txHash.slice(-8)}
              </a>
            )}
            <button onClick={handleReset} className="reset-button">
              继续授权
            </button>
          </div>
        )}
      </div>

      {/* 说明 */}
      <div className="info-card tips">
        <h4>💡 使用说明</h4>
        <ul className="txt">
          <li>查看当前授权额度</li>
          <li>输入特定数量进行授权</li>
          <li>点击"无限授权"可授权最大额度（不推荐）</li>
          <li>授权后可以随时修改授权额度</li>
          <li>设置授权为 0 可以取消授权</li>
        </ul>
      </div>
    </div>
  );
}
