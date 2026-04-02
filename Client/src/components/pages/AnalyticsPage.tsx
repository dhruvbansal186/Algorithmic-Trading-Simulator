import { useState, useMemo } from 'react';
import { TrendingUp, DollarSign, BarChart2, Award, ArrowUpRight, ArrowDownRight, Bot, User, Target, TrendingDown, Cpu, Activity, Zap, Layers, Shield, History } from 'lucide-react';

interface StatCard {
  label: string;
  value: string;
  change?: string;
  isPositive?: boolean;
  icon: React.ReactNode;
}

export function AnalyticsPage() {
  const [timeframe, setTimeframe] = useState('1M');
  const [tradeMode, setTradeMode] = useState<'all' | 'manual' | 'bot'>('all');

  const portfolioHistory = useMemo(() => {
    return {
      '1W': [45000, 44800, 46200, 45500, 47000, 46800, 48200],
      '1M': [38000, 39200, 38500, 40100, 41500, 39800, 42000, 43500, 41200, 43800, 44200, 42500, 45000, 44800, 46200, 45500, 47000, 46800, 48200, 47500],
      '3M': Array.from({length: 40}, () => 35000 + Math.random() * 15000),
      'ALL': Array.from({length: 60}, () => 20000 + Math.random() * 30000)
    }[timeframe] || [];
  }, [timeframe]);

  const allocation = [
    { symbol: 'BTC', percentage: 45, color: '#F7931A' },
    { symbol: 'ETH', percentage: 25, color: '#627EEA' },
    { symbol: 'SOL', percentage: 15, color: '#9945FF' },
    { symbol: 'Others', percentage: 15, color: '#888888' },
  ];

  const dailyPnL = useMemo(() => Array.from({ length: 14 }).map(() => (Math.random() - 0.4) * 1000), []);

  const allRecentTrades = [
    { symbol: 'BTC/USD', side: 'Buy', price: 62450, pnl: +801.22, date: '2024-03-24', type: 'manual' },
    { symbol: 'ETH/USD', side: 'Sell', price: 3450, pnl: +147.97, date: '2024-03-23', type: 'bot' },
    { symbol: 'SOL/USD', side: 'Buy', price: 152, pnl: -159.75, date: '2024-03-22', type: 'manual' },
    { symbol: 'BTC/USD', side: 'Sell', price: 63100, pnl: +520.40, date: '2024-03-21', type: 'bot' },
    { symbol: 'AVAX/USD', side: 'Buy', price: 28, pnl: +608.00, date: '2024-03-20', type: 'bot' },
  ];

  const botDecisions = [
    { id: 1, time: '10:45', pair: 'BTC/USD', signal: 'BUY', reason: 'EMA Cross + Vol Spike', conf: 88 },
    { id: 2, time: '10:12', pair: 'ETH/USD', signal: 'HOLD', reason: 'Spread > 0.15% (Skipped)', conf: 60 },
    { id: 3, time: '09:55', pair: 'SOL/USD', signal: 'SELL', reason: 'RSI Overbought (78.5)', conf: 92 },
    { id: 4, time: '09:30', pair: 'BTC/USD', signal: 'BUY', reason: 'Support + OB Imbalance', conf: 81 },
    { id: 5, time: '08:15', pair: 'AVAX/USD', signal: 'SELL', reason: 'Momentum Divergence', conf: 74 },
    { id: 6, time: '07:40', pair: 'LINK/USD', signal: 'BUY', reason: 'Accumulation Detected', conf: 85 },
  ];

  const featureSignals = [
    { name: 'Trend (EMA 5/20)', value: 'Bullish Cross', up: true },
    { name: 'RSI (14)', value: '28.4 (Oversold)', up: true },
    { name: 'Momentum', value: 'Accelerating', up: true },
    { name: 'OB Imbalance', value: '68% Bids', up: true },
    { name: 'Spread Status', value: 'Normal (1.2 bps)', up: null },
    { name: 'Volume Spike', value: 'Detected (+140%)', up: true },
  ];

  const recentTrades = allRecentTrades.filter(t => tradeMode === 'all' || t.type === tradeMode);

  const statsData: Record<'all' | 'manual' | 'bot', StatCard[]> = {
    all: [
      { label: 'Total P&L', value: '+$14,250.00', change: '+5.4% this week', isPositive: true, icon: <DollarSign size={14} /> },
      { label: 'Win Rate', value: '68.2%', change: 'Top Decile', isPositive: true, icon: <Award size={14} /> },
      { label: 'Profit Factor', value: '1.85', change: 'Highly Profitable', isPositive: true, icon: <Target size={14} /> },
      { label: 'Max Drawdown', value: '-4.2%', change: 'Low Risk', isPositive: false, icon: <TrendingDown size={14} /> },
      { label: 'Total Trades', value: '247', change: 'Active', isPositive: true, icon: <BarChart2 size={14} /> },
      { label: 'Best Asset', value: 'BTC/USD', change: '+$8,240 PnL', isPositive: true, icon: <TrendingUp size={14} /> },
    ],
    manual: [
      { label: 'Total P&L', value: '+$3,450.00', change: '-1.2% this week', isPositive: false, icon: <DollarSign size={14} /> },
      { label: 'Win Rate', value: '55.5%', change: 'Average', isPositive: false, icon: <Award size={14} /> },
      { label: 'Profit Factor', value: '1.20', change: 'Profitable', isPositive: true, icon: <Target size={14} /> },
      { label: 'Max Drawdown', value: '-8.5%', change: 'Med Risk', isPositive: false, icon: <TrendingDown size={14} /> },
      { label: 'Total Trades', value: '84', change: 'Active', isPositive: true, icon: <BarChart2 size={14} /> },
      { label: 'Best Asset', value: 'SOL/USD', change: '+$1,120 PnL', isPositive: true, icon: <TrendingUp size={14} /> },
    ],
    bot: [
      { label: 'Total P&L', value: '+$10,800.00', change: '+8.4% this week', isPositive: true, icon: <DollarSign size={14} /> },
      { label: 'Win Rate', value: '74.8%', change: 'Top Percentile', isPositive: true, icon: <Award size={14} /> },
      { label: 'Profit Factor', value: '2.40', change: 'Exceptional', isPositive: true, icon: <Target size={14} /> },
      { label: 'Max Drawdown', value: '-1.2%', change: 'Very Low Risk', isPositive: false, icon: <TrendingDown size={14} /> },
      { label: 'Total Trades', value: '163', change: 'Highly Active', isPositive: true, icon: <BarChart2 size={14} /> },
      { label: 'Best Asset', value: 'ETH/USD', change: '+$4,320 PnL', isPositive: true, icon: <TrendingUp size={14} /> },
    ]
  };

  const stats = statsData[tradeMode];

  return (
    <div className="flex flex-col w-full h-full gap-0 overflow-hidden bg-main font-sans select-none focus:outline-none focus:ring-0">
      {/* Header & Filters */}
      <div className="px-4 py-3 border-b border-white/5 bg-panel flex items-center justify-between shrink-0 shadow-md shadow-black/20 z-10">
        <div className="flex items-center gap-3">
           <h2 className="text-sm font-bold font-display text-main uppercase tracking-wider">Strategy Analytics</h2>
           <div className="px-2 py-0.5 rounded-md bg-up/10 text-up text-[10px] font-bold border border-up/20 flex items-center gap-1.5">
             <span className="w-1.5 h-1.5 rounded-full bg-up animate-pulse" /> LIVE
           </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex gap-1 bg-main p-1 rounded-xl border border-white/5 shadow-inner">
            {(['all', 'manual', 'bot'] as const).map(mode => (
              <button
                key={mode}
                onClick={() => setTradeMode(mode)}
                className={`px-3 py-1.5 text-[10px] uppercase tracking-wider font-bold rounded-lg flex items-center gap-1.5 transition-all ${
                  tradeMode === mode ? 'bg-panel shadow-md shadow-black/20 text-main' : 'text-muted hover:text-main'
                }`}
              >
                {mode === 'all' && <Layers size={12} />}
                {mode === 'manual' && <User size={12} />}
                {mode === 'bot' && <Bot size={12} />}
                {mode === 'all' ? 'Combined' : mode === 'manual' ? 'Manual' : 'Alpha Bot'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Grid Scroll Area */}
      <div className="flex flex-col lg:flex-row flex-1 min-h-0 overflow-hidden p-3 gap-3">
        
        {/* Left Column (Scrollable Grid) */}
        <div className="flex-1 flex flex-col gap-3 min-h-0 overflow-y-auto no-scrollbar">
          
          {/* Stat Cards - 6 cols */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 shrink-0">
            {stats.map((stat, i) => (
              <div key={i} className="bg-panel border border-white/5 rounded-xl p-4 flex flex-col justify-between hover:border-white/10 transition-colors shadow-lg shadow-black/20 group">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] text-muted uppercase tracking-wider font-bold">{stat.label}</span>
                  <div className="text-muted group-hover:text-main transition-colors">{stat.icon}</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-main font-mono leading-none mb-1.5">{stat.value}</div>
                  {stat.change && (
                    <div className={`text-[10px] font-bold ${stat.isPositive ? 'text-up' : stat.isPositive === false ? 'text-down' : 'text-muted'}`}>
                      {stat.change}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          
          {/* Portfolio Performance Chart Panel */}
          <div className="min-h-[220px] bg-panel border border-white/5 rounded-xl flex flex-col shrink-0 shadow-lg shadow-black/20">
            <div className="px-4 py-3 border-b border-white/5 bg-main/20 flex items-center justify-between rounded-t-xl">
              <span className="text-[11px] font-bold text-muted uppercase tracking-wider flex items-center gap-1.5"><Activity size={14} /> Strategy Equity Curve</span>
              <div className="flex gap-1 bg-main p-1 rounded-lg border border-white/5 shadow-inner">
                {['1W', '1M', '3M', 'ALL'].map(period => (
                  <button 
                    key={period} 
                    onClick={() => setTimeframe(period)}
                    className={`text-[9px] uppercase font-bold px-3 py-1 rounded-md transition-colors ${period === timeframe ? 'bg-panel shadow-sm shadow-black/20 text-main' : 'text-muted hover:text-main'}`}>
                    {period}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1 p-4 flex items-end gap-[1px] min-w-0">
              {portfolioHistory.map((value, i) => {
                const max = Math.max(...portfolioHistory);
                const min = Math.min(...portfolioHistory);
                const height = max === min ? 50 : ((value - min) / (max - min)) * 100;
                const isLast = i === portfolioHistory.length - 1;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center justify-end h-full group relative min-w-0">
                    <div className="absolute bottom-full mb-2 text-[10px] text-main font-bold opacity-0 group-hover:opacity-100 transition-opacity font-mono z-10 bg-panel px-2 py-1 rounded-md border border-white/5 pointer-events-none whitespace-nowrap shadow-lg shadow-black/40">
                      ${(value / 1000).toFixed(1)}k
                    </div>
                    <div
                      className={`w-full rounded-t-sm transition-all min-w-[2px] ${isLast ? 'bg-up shadow-[0_0_10px_rgba(34,197,94,0.4)]' : 'bg-up/40 hover:bg-up/60'}`}
                      style={{ height: `${Math.max(height, 5)}%` }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Row 3: Alpha Bot Signals */}
          <div className="flex flex-col md:flex-row gap-3 shrink-0">
            
            {/* Bot Status Panel */}
            <div className="w-full md:w-1/3 bg-panel border border-white/5 rounded-xl flex flex-col shadow-lg shadow-black/20">
              <div className="px-4 py-3 border-b border-white/5 bg-main/20 text-[11px] font-bold text-muted uppercase tracking-wider flex justify-between items-center rounded-t-xl">
                 <span className="flex items-center gap-1.5"><Bot size={14}/> Alpha Bot Bias</span>
                 <span className="text-up flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-up animate-pulse"/> ACTIVE</span>
              </div>
              <div className="p-3 flex flex-col gap-2.5 flex-1 justify-center">
                 <div className="flex justify-between items-center p-3 bg-main/20 rounded-lg border border-white/5 shadow-sm">
                    <span className="text-[10px] text-muted font-bold uppercase tracking-wider">Current Signal</span>
                    <span className="text-xs font-bold text-up bg-up/10 border border-up/20 px-2 py-0.5 rounded shadow-sm">STRONG BUY</span>
                 </div>
                 <div className="flex justify-between items-center p-3 bg-main/20 rounded-lg border border-white/5 shadow-sm">
                    <span className="text-[10px] text-muted font-bold uppercase tracking-wider">Confidence</span>
                    <span className="text-xs font-mono font-bold text-main">87.5%</span>
                 </div>
                 <div className="flex justify-between items-center p-3 bg-main/20 rounded-lg border border-white/5 shadow-sm">
                    <span className="text-[10px] text-muted font-bold uppercase tracking-wider">Market Bias</span>
                    <span className="text-xs font-bold text-up flex items-center gap-1"><TrendingUp size={12}/> Bullish</span>
                 </div>
              </div>
            </div>

            {/* Feature Signals Panel */}
            <div className="w-full md:w-2/3 bg-panel border border-white/5 rounded-xl flex flex-col shadow-lg shadow-black/20">
              <div className="px-4 py-3 border-b border-white/5 bg-main/20 text-[11px] font-bold text-muted uppercase tracking-wider flex items-center gap-1.5 rounded-t-xl">
                 <Zap size={14} /> Quant Feature Signals
              </div>
              <div className="p-3 grid grid-cols-2 lg:grid-cols-3 gap-2 flex-1">
                {featureSignals.map(sig => (
                   <div key={sig.name} className="flex flex-col p-3 bg-main/20 border border-white/5 rounded-lg justify-center shadow-sm">
                      <span className="text-[9px] text-muted font-bold tracking-wider uppercase mb-1">{sig.name}</span>
                      <span className={`text-xs font-mono font-bold ${sig.up ? 'text-up' : sig.up === false ? 'text-down' : 'text-main'}`}>{sig.value}</span>
                   </div>
                ))}
              </div>
            </div>

          </div>

          {/* Row 4: P&L and Allocation */}
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            
            {/* Daily P&L Panel */}
            <div className="flex-[3] bg-panel border border-white/5 rounded-xl flex flex-col min-h-[180px] shadow-lg shadow-black/20">
              <div className="px-4 py-3 border-b border-white/5 bg-main/20 text-[11px] font-bold text-muted uppercase tracking-wider flex items-center gap-1.5 rounded-t-xl">
                 <BarChart2 size={14}/> Daily P&L (14D)
              </div>
              <div className="flex-1 relative flex items-center gap-[2px] p-4 h-full">
                 <div className="absolute left-4 right-4 h-[1px] bg-white/5 top-1/2 -translate-y-[0.5px]" />
                 {dailyPnL.map((pnl, i) => {
                    const heightPct = Math.min((Math.abs(pnl) / 1000) * 50, 50);
                    return (
                       <div key={i} className="flex-1 h-full relative group cursor-pointer">
                          {pnl >= 0 ? (
                             <div className="absolute bottom-1/2 w-full bg-up/80 rounded-t-sm group-hover:bg-up transition-colors z-10 shadow-[0_0_8px_rgba(34,197,94,0.15)]" style={{ height: `${heightPct}%` }} />
                          ) : (
                             <div className="absolute top-1/2 w-full bg-down/80 rounded-b-sm group-hover:bg-down transition-colors z-10 shadow-[0_0_8px_rgba(239,68,68,0.15)]" style={{ height: `${heightPct}%` }} />
                          )}
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 text-[10px] text-main font-bold opacity-0 group-hover:opacity-100 transition-opacity font-mono z-20 bg-panel px-2 py-1 rounded-md border border-white/5 pointer-events-none whitespace-nowrap shadow-lg shadow-black/40">
                             {pnl >= 0 ? '+' : '-'}${Math.abs(pnl).toFixed(2)}
                          </div>
                       </div>
                    )
                 })}
              </div>
            </div>

            {/* Asset Allocation Panel */}
            <div className="flex-[2] bg-panel border border-white/5 rounded-xl flex flex-col min-h-[180px] shadow-lg shadow-black/20">
              <div className="px-4 py-3 border-b border-white/5 bg-main/20 text-[11px] font-bold text-muted uppercase tracking-wider flex items-center gap-1.5 rounded-t-xl">
                 <Shield size={14}/> Asset Allocation
              </div>
              <div className="p-4 flex flex-col gap-3 flex-1 justify-center">
                {allocation.map(a => (
                  <div key={a.symbol} className="flex flex-col gap-1.5">
                     <div className="flex justify-between items-center text-xs">
                        <div className="flex items-center gap-2">
                           <div className="w-2 h-2 rounded-full shadow-sm" style={{backgroundColor: a.color}} />
                           <span className="font-bold text-main">{a.symbol}</span>
                        </div>
                        <span className="font-mono text-muted font-semibold">{a.percentage}%</span>
                     </div>
                     <div className="h-2 w-full bg-main/20 rounded-full overflow-hidden shadow-inner">
                        <div className="h-full rounded-full transition-all" style={{ width: `${a.percentage}%`, backgroundColor: a.color }} />
                     </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Right Sidebar (Scrollable Feeds) */}
        <div className="w-full lg:w-[350px] flex flex-col gap-3 shrink-0 min-h-0">
          
          {/* Bot Decision Feed */}
          <div className="flex-1 bg-panel border border-white/5 rounded-xl flex flex-col min-h-[250px] shadow-lg shadow-black/20">
            <div className="px-4 py-3 border-b border-white/5 bg-main/20 text-[11px] font-bold text-muted uppercase tracking-wider flex justify-between items-center shrink-0 rounded-t-xl">
              <span className="flex items-center gap-1.5"><Cpu size={14}/> Bot Decision Log</span>
            </div>
            <div className="flex-1 overflow-y-auto no-scrollbar p-2">
              {botDecisions.map(d => (
                <div key={d.id} className="flex flex-col gap-1.5 p-3 border-b border-white/5 hover:bg-main/20 rounded-lg transition-colors group">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-muted font-mono">{d.time} • <span className="font-bold text-main">{d.pair}</span></span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${d.signal === 'BUY' ? 'bg-up/10 text-up border-up/20' : d.signal === 'SELL' ? 'bg-down/10 text-down border-down/20' : 'bg-main/30 text-main border-main/50'}`}>{d.signal}</span>
                  </div>
                  <div className="flex justify-between items-end">
                    <span className="text-xs font-medium text-main">{d.reason}</span>
                    <span className="text-[10px] font-mono text-muted group-hover:text-main transition-colors">Conf: {d.conf}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Trades Table Panel */}
          <div className="flex-1 bg-panel border border-white/5 rounded-xl flex flex-col min-h-[250px] shadow-lg shadow-black/20">
            <div className="px-4 py-3 border-b border-white/5 bg-main/20 text-[11px] font-bold text-muted uppercase tracking-wider flex items-center gap-1.5 shrink-0 rounded-t-xl">
              <History size={14} /> Recent Executions
            </div>
            <div className="flex-1 overflow-y-auto no-scrollbar">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-muted border-b border-white/5 text-[9px] uppercase tracking-wider bg-panel/90 sticky top-0 z-10">
                    <th className="py-2 px-3 font-medium">Symbol</th>
                    <th className="py-2 px-3 font-medium text-right">Price</th>
                    <th className="py-2 px-3 font-medium text-right">PnL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {recentTrades.map((trade, i) => (
                    <tr key={i} className="hover:bg-main/20 transition-colors group">
                      <td className="py-2 px-3">
                        <div className="flex flex-col">
                          <span className="font-bold text-main text-xs flex items-center gap-1">
                            <span className={trade.side === 'Buy' ? 'text-up' : 'text-down'}>{trade.side === 'Buy' ? 'B' : 'S'}</span>
                            {trade.symbol}
                          </span>
                          <span className="text-[9px] text-muted font-mono mt-0.5 flex items-center gap-1">
                            {trade.date}
                            {tradeMode === 'all' && (
                              <span title={trade.type === 'bot' ? 'Bot Trade' : 'Manual Trade'}>
                                {trade.type === 'bot' ? <Bot size={10} /> : <User size={10} />}
                              </span>
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-xs text-muted font-medium">
                        ${trade.price.toLocaleString()}
                      </td>
                      <td className={`py-2 px-3 text-right font-mono text-xs font-bold ${trade.pnl >= 0 ? 'text-up' : 'text-down'}`}>
                        {trade.pnl >= 0 ? '+' : ''}${Math.abs(trade.pnl).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
