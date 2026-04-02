import { useState, useRef, useCallback, useEffect } from 'react';
import { ChartPanel, OrderBook, Balances, OrderForm } from '../panels';
import { Maximize2, X, Bot, User, Zap, Brain, Square, Play, Crosshair, Activity, TrendingUp, Award, BarChart2 } from 'lucide-react';
import { MiniSparkline } from '../shared/MiniSparkline';

interface TradePageProps {
  darkMode: boolean;
}

export function TradePage({ darkMode }: TradePageProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [timeframe, setTimeframe] = useState('1m');
  const [tradeMode, setTradeMode] = useState<'manual' | 'bot'>('manual');
  const [botMode, setBotMode] = useState<'auto' | 'suggestion'>('auto');
  const [isBotActive, setIsBotActive] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Custom Resizability
  const [leftWidth, setLeftWidth] = useState(20);
  const [rightWidth, setRightWidth] = useState(25);
  const [chartHeight, setChartHeight] = useState(70);
  const [orderFormHeight, setOrderFormHeight] = useState(85);

  const isResizing = useRef<string | null>(null);

  const startResizing = (type: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    isResizing.current = type;
    setIsDragging(true);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', stopResizing);
    document.body.style.cursor = type.includes('width') ? 'col-resize' : 'row-resize';
  };

  const stopResizing = useCallback(() => {
    isResizing.current = null;
    setIsDragging(false);
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', stopResizing);
    document.body.style.cursor = 'default';
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isResizing.current) return;
    const { clientX, clientY } = e;
    const { innerWidth } = window;

    if (isResizing.current === 'left-width') {
      const newWidth = (clientX / innerWidth) * 100;
      if (newWidth > 10 && newWidth < 40) setLeftWidth(newWidth);
    } else if (isResizing.current === 'right-width') {
      const newWidth = ((innerWidth - clientX) / innerWidth) * 100;
      if (newWidth > 15 && newWidth < 40) setRightWidth(newWidth);
    } else if (isResizing.current === 'chart-height') {
      const container = document.getElementById('middle-panel');
      if (container) {
        const rect = container.getBoundingClientRect();
        const newHeight = ((clientY - rect.top) / rect.height) * 100;
        if (newHeight > 20 && newHeight < 90) setChartHeight(newHeight);
      }
    } else if (isResizing.current === 'order-form-height') {
      const container = document.getElementById('right-panel');
      if (container) {
        const rect = container.getBoundingClientRect();
        const newHeight = ((clientY - rect.top) / rect.height) * 100;
        if (newHeight > 20 && newHeight < 90) setOrderFormHeight(newHeight);
      }
    }
  }, []);

  useEffect(() => {
    return () => stopResizing();
  }, [stopResizing]);

  const middleWidth = 100 - leftWidth - rightWidth;
  const timeframes = ['1s', '5s', '1m', '5m', '1h', '1D'];
  const botPnlHistory = [5, 8, 12, 10, 15, 22, 25, 23, 30, 35, 40, 38, 45, 55, 52, 60];

  return (
    <div className="flex w-full h-full gap-0 overflow-hidden select-none">
      {/* LEFT PANEL: Order Book */}
      <div
        style={{ width: `${leftWidth}%` }}
        className="hidden md:flex flex-col pr-[2px] h-full min-w-[150px]"
      >
        <div className="flex-1 bg-panel border border-white/5 rounded-xl shadow-lg shadow-black/20 flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-white/5 bg-main/20 text-[11px] font-bold text-muted uppercase tracking-wider rounded-t-xl">Order Book</div>
          <div className="flex-1 px-2 pt-2 overflow-hidden flex flex-col no-scrollbar">
            <OrderBook />
          </div>
        </div>
      </div>

      {/* Horizontal Divider 1 */}
      <div
        onMouseDown={startResizing('left-width')}
        className="w-1 shrink-0 hover:bg-panel cursor-col-resize transition-all hidden md:flex items-center justify-center group"
      >
        <div className="w-[2px] h-8 bg-main/50 rounded-full group-hover:bg-muted transition-colors" />
      </div>

      {/* MIDDLE PANEL: Chart & Positions */}
      <div
        id="middle-panel"
        style={{ width: `${middleWidth}%` }}
        className="flex flex-col px-[2px] h-full flex-1"
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Chart Section */}
          <div
            style={{ height: isFullscreen ? '100vh' : `${chartHeight}%` }}
            className={`${!isDragging ? 'transition-all duration-300 ease-in-out' : ''} ${isFullscreen ? "fixed inset-0 z-[100]" : "pb-[2px] shrink-0"}`}
          >
            <div className={`h-full flex flex-col overflow-hidden ${!isDragging ? 'transition-all duration-300' : ''} ${isFullscreen ? 'rounded-none border-none bg-panel' : 'bg-panel border border-white/5 rounded-xl shadow-lg shadow-black/20'}`}>
              <div className="px-4 py-3 border-b border-white/5 bg-main/20 flex items-center justify-between rounded-t-xl">
                <span className="flex items-center gap-2 font-bold text-sm text-main">
                  BTC/USD
                  <span className="text-up text-xs font-semibold">+2.45%</span>
                </span>
                <div className="flex items-center gap-3">
                  <div className="flex gap-1 font-medium overflow-x-auto no-scrollbar">
                    {timeframes.map(tf => (
                      <button
                        key={tf}
                        onClick={() => setTimeframe(tf)}
                        className={`text-[11px] px-2 py-1 rounded-md transition-all whitespace-nowrap font-semibold ${tf === timeframe ? 'bg-main text-main shadow-sm' : 'text-muted hover:text-main hover:bg-main/50'}`}
                      >
                        {tf}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setIsFullscreen(!isFullscreen)}
                    className="text-muted hover:text-main transition-colors p-1"
                    title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                  >
                    {isFullscreen ? <X size={16} /> : <Maximize2 size={16} />}
                  </button>
                </div>
              </div>
              <div className="flex-1 p-0 flex items-center justify-center relative bg-panel min-h-0">
                <ChartPanel darkMode={darkMode} timeframe={timeframe} />
              </div>
            </div>
          </div>

          {/* Vertical Divider 1 */}
          <div
            onMouseDown={startResizing('chart-height')}
            className="h-1 shrink-0 hover:bg-panel cursor-row-resize transition-all flex items-center justify-center group"
          >
            <div className="h-[2px] w-8 bg-main/50 rounded-full group-hover:bg-muted transition-colors" />
          </div>

          {/* Positions Section */}
          <div className="flex-1 min-h-0 pt-[2px]">
            <div className="h-full bg-panel border border-white/5 rounded-xl shadow-lg shadow-black/20 flex flex-col overflow-hidden">
              <div className="px-4 py-3 border-b border-white/5 bg-main/20 flex items-center justify-between rounded-t-xl">
                <span className="text-[11px] font-bold text-muted uppercase tracking-wider">Positions</span>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-muted font-semibold">3 Open</span>
                  <button className="text-[10px] px-2.5 py-1 rounded bg-down/10 text-down border border-down/20 hover:bg-down/20 transition-colors font-bold">Close All</button>
                </div>
              </div>
            <div className="flex-1 px-2 overflow-auto text-sm no-scrollbar transform-gpu overscroll-contain">
                <table className="w-full text-left border-collapse min-w-[600px]">
                  <thead>
                    <tr className="text-muted border-b border-white/5 text-[10px] uppercase tracking-wider">
                      <th className="pb-2 font-medium">Symbol</th>
                      <th className="pb-2 font-medium">Side</th>
                      <th className="pb-2 font-medium">Size</th>
                      <th className="pb-2 font-medium">Entry Price</th>
                      <th className="pb-2 font-medium">Mark Price</th>
                      <th className="pb-2 font-medium text-right">PnL (ROE%)</th>
                      <th className="pb-2 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {[
                      { symbol: 'BTC/USD', side: 'Long', size: '0.450', entry: '62,450.00', mark: '64,230.50', pnl: '+801.22', roe: '+3.2%', isPositive: true },
                      { symbol: 'ETH/USD', side: 'Short', size: '2.120', entry: '3,450.00', mark: '3,380.20', pnl: '+147.97', roe: '+2.1%', isPositive: true },
                      { symbol: 'SOL/USD', side: 'Long', size: '45.00', entry: '152.00', mark: '148.45', pnl: '-159.75', roe: '-2.4%', isPositive: false },
                    ].map((pos, i) => (
                      <tr key={i} className="group hover:bg-panel/50 transition-colors">
                        <td className="py-1.5 font-bold text-main text-xs">{pos.symbol}</td>
                        <td className={`py-1.5 text-xs font-semibold ${pos.side === 'Long' ? 'text-up' : 'text-down'}`}>{pos.side}</td>
                        <td className="py-1.5 font-mono text-xs">{pos.size}</td>
                        <td className="py-1.5 font-mono text-muted text-xs">{pos.entry}</td>
                        <td className="py-1.5 font-mono text-muted text-xs">{pos.mark}</td>
                        <td className={`py-1.5 text-right font-mono font-bold text-xs ${pos.isPositive ? 'text-up' : 'text-down'}`}>
                          {pos.pnl} <span className="text-[10px] font-medium opacity-80 ml-1">({pos.roe})</span>
                        </td>
                        <td className="py-1.5 text-right">
                          <button className="text-[10px] px-3 py-1 rounded bg-panel border border-white/5 hover:border-down/50 hover:text-down transition-colors font-semibold">
                            Close
                          </button>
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

      {/* Horizontal Divider 2 */}
      <div
        onMouseDown={startResizing('right-width')}
        className="w-1 shrink-0 hover:bg-panel cursor-col-resize transition-all hidden md:flex items-center justify-center group"
      >
        <div className="w-[2px] h-8 bg-main/50 rounded-full group-hover:bg-muted transition-colors" />
      </div>

      {/* RIGHT PANEL: Order Form & Balances */}
      <div
        id="right-panel"
        style={{ width: `${rightWidth}%` }}
        className="hidden md:flex flex-col pl-[2px] h-full min-w-[200px]"
      >
        <div className="flex flex-col h-full overflow-hidden">
          <div
            style={{ height: `${orderFormHeight}%` }}
            className="pb-[2px] shrink-0"
          >
            <div className="h-full bg-panel border border-white/5 rounded-xl shadow-lg shadow-black/20 flex flex-col overflow-hidden">
              <div className="px-4 py-3 border-b border-white/5 bg-main/20 flex items-center justify-between rounded-t-xl">
                <span className="text-[11px] font-bold text-muted uppercase tracking-wider">Place Order</span>
                <div className="flex w-[110px] bg-main p-1 rounded-lg border border-white/5 shadow-inner">
                  <button
                    onClick={() => setTradeMode('manual')}
                    className={`flex-1 py-1 text-[9px] uppercase tracking-wider font-bold rounded-md flex items-center justify-center gap-1 transition-all ${tradeMode === 'manual' ? 'bg-panel shadow-md shadow-black/20 text-main' : 'text-muted hover:text-main'}`}
                  >
                    <User size={12} /> Manual
                  </button>
                  <button
                    onClick={() => setTradeMode('bot')}
                    className={`flex-1 py-1 text-[9px] uppercase tracking-wider font-bold rounded-md flex items-center justify-center gap-1 transition-all ${tradeMode === 'bot' ? 'bg-panel shadow-md shadow-black/20 text-main' : 'text-muted hover:text-main'}`}
                  >
                    <Bot size={12} /> Bot
                  </button>
                </div>
              </div>
              <div className="flex-1 p-3 flex flex-col overflow-y-auto no-scrollbar">
                {tradeMode === 'manual' ? (
                  <OrderForm compact={orderFormHeight < 60} />
                ) : (
                  <div className="flex-1 flex flex-col min-h-0">
                    {/* Bot Mode Toggle Tabs */}
                    <div className="flex bg-main p-1 rounded-lg border border-white/5 shadow-inner mb-3 shrink-0">
                      <button
                        onClick={() => setBotMode('auto')}
                        className={`flex-1 text-[11px] py-1.5 rounded-md font-bold transition-all flex items-center justify-center gap-1.5 ${botMode === 'auto' ? 'bg-panel shadow-md shadow-black/20 text-main' : 'text-muted hover:text-main'}`}
                      >
                        <Zap size={12} /> Auto Mode
                      </button>
                      <button
                        onClick={() => setBotMode('suggestion')}
                        className={`flex-1 text-[11px] py-1.5 rounded-md font-bold transition-all flex items-center justify-center gap-1.5 ${botMode === 'suggestion' ? 'bg-panel shadow-md shadow-black/20 text-main' : 'text-muted hover:text-main'}`}
                      >
                        <Brain size={12} /> Suggestion
                      </button>
                    </div>

                    <div className="flex-1 overflow-y-auto no-scrollbar space-y-3 pb-2">
                      {botMode === 'auto' ? (
                        <div className="bg-main/20 p-3 border border-white/5 rounded-lg flex flex-col h-full">
                          <div className="flex justify-between items-center mb-2 shrink-0">
                            <span className="text-sm font-semibold text-main">Market Maker Bot</span>
                            <div className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${isBotActive ? 'bg-up/20 text-up' : 'bg-muted/20 text-muted'}`}>
                              {isBotActive ? 'Running' : 'Stopped'}
                            </div>
                          </div>
                          
                          <div className="flex-1 overflow-y-auto no-scrollbar -mx-3 px-3 py-2 space-y-3">
                            <div className="p-2.5 bg-main/30 rounded-lg border border-white/5">
                              <div className="text-[10px] text-muted uppercase tracking-wider font-bold mb-1">Total PNL</div>
                              <div className="flex items-end justify-between gap-4">
                                <span className="text-lg font-bold text-up font-mono">+$60.32</span>
                                <MiniSparkline data={botPnlHistory} height={30} width={100} />
                              </div>
                            </div>

                            <div className="p-3 bg-main/30 rounded-lg border border-white/5 space-y-2">
                              <div className="flex justify-between items-center text-xs">
                                <span className="text-muted flex items-center gap-1.5"><BarChart2 size={12} /> Total Trades</span>
                                <span className="font-mono text-main font-bold">48</span>
                              </div>
                              <div className="flex justify-between items-center text-xs">
                                <span className="text-muted flex items-center gap-1.5"><Award size={12} /> Win Rate</span>
                                <span className="font-mono text-main font-bold">71.4%</span>
                              </div>
                            </div>

                            <div className="p-3 bg-main/30 rounded-lg border border-white/5 space-y-2 text-xs text-muted">
                              <div className="flex justify-between items-center">
                                <span>Strategy</span>
                                <span className="font-bold text-main bg-panel px-2 py-1 rounded">Grid / Spread</span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span>Order Size</span>
                                <span className="font-mono text-main bg-panel px-2 py-1 rounded">0.01 BTC</span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span>Spread Target</span>
                                <span className="font-mono text-main bg-panel px-2 py-1 rounded">0.20%</span>
                              </div>
                            </div>
                          </div>
                          <div className="pt-3 shrink-0">
                            <button
                              onClick={() => setIsBotActive(!isBotActive)}
                              className={`w-full py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${isBotActive ? 'bg-down/10 text-down border border-down/30 hover:bg-down/20' : 'bg-up/10 text-up border border-up/30 hover:bg-up/20'}`}
                            >
                              {isBotActive ? <><Square size={14} /> Stop Bot</> : <><Play size={14} /> Start Auto-Trading</>}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-main/20 p-3 border border-white/5 rounded-lg">
                          <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-up/20 rounded-lg text-up border border-up/30 shadow-inner">
                              <Crosshair size={18} />
                            </div>
                            <div>
                              <div className="text-sm font-bold text-main flex items-center gap-2">Alpha Signal: <span className="text-up">BUY</span></div>
                              <div className="text-[10px] text-muted font-medium mt-0.5">Confidence: <span className="text-main">87%</span></div>
                            </div>
                          </div>
                          <div className="space-y-2 mb-4">
                            <div className="flex items-center justify-between text-xs p-2 bg-main/30 rounded border border-white/5">
                              <span className="text-muted flex items-center gap-1.5"><Activity size={12}/> RSI (14)</span>
                              <span className="font-mono text-main">28.4 (Oversold)</span>
                            </div>
                            <div className="flex items-center justify-between text-xs p-2 bg-main/30 rounded border border-white/5">
                              <span className="text-muted flex items-center gap-1.5"><TrendingUp size={12}/> MACD</span>
                              <span className="font-mono text-up">Bullish Cross</span>
                            </div>
                          </div>
                          <div className="p-2.5 border border-up/30 bg-up/5 rounded-lg mb-4 text-center shadow-inner">
                            <div className="text-[10px] text-muted uppercase tracking-wider mb-1 font-bold">Suggested Order</div>
                            <div className="font-mono text-sm font-bold text-main">Limit Buy 0.5 BTC @ $64,200</div>
                          </div>
                          <div className="flex gap-2">
                            <button className="flex-1 py-2 bg-panel border border-white/5 hover:border-white/20 text-muted hover:text-main rounded-lg text-xs font-bold transition-colors">
                              Dismiss
                            </button>
                            <button className="flex-[2] py-2 bg-up hover:brightness-110 text-white rounded-lg text-xs font-bold transition-colors shadow-sm">
                              Execute 1-Click
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Vertical Divider 2 */}
          <div
            onMouseDown={startResizing('order-form-height')}
            className="h-1 shrink-0 hover:bg-panel cursor-row-resize transition-all flex items-center justify-center group"
          >
            <div className="h-[2px] w-8 bg-main/50 rounded-full group-hover:bg-muted transition-colors" />
          </div>

          <div className="flex-1 min-h-0 pt-[2px]">
            <div className="h-full bg-panel border border-main/50 rounded-md flex flex-col overflow-hidden">
              <div className="px-3 py-2 border-b border-main/50 bg-main/10 text-[11px] font-bold text-muted uppercase tracking-wider">Balances</div>
              <div className="flex-1 p-2 flex flex-col overflow-y-auto no-scrollbar">
                <Balances />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
