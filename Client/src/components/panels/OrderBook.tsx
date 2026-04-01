import { useCallback, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { DashboardContextType } from '../layouts/Layout';
import { useOrderBookWebSocket } from '../../hooks/useOrderBookWebSocket';

export function OrderBook() {
  const depthLimit = 15;

  type BookRow = {
    key: string;
    price: number | string;
    amount: number | string;
    total: number | string;
    depthWidth: number;
  };

  const { activeSymbol } = useOutletContext<DashboardContextType>();

  const wsSymbol = useMemo(() => {
    const symbolMap: Record<string, string> = {
      'BTC/INR': 'BANK',
      'ETH/INR': 'TECH',
      'SOL/INR': 'MEME',
    };

    return symbolMap[activeSymbol] ?? activeSymbol;
  }, [activeSymbol]);

  const [asks, setAsks] = useState<BookRow[]>([]);
  const [bids, setBids] = useState<BookRow[]>([]);
  const [currentPrice, setCurrentPrice] = useState(100.00);

  const rowsEqual = (a: BookRow[], b: BookRow[]) => {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (
        a[i].key !== b[i].key ||
        a[i].price !== b[i].price ||
        a[i].amount !== b[i].amount ||
        a[i].total !== b[i].total ||
        a[i].depthWidth !== b[i].depthWidth
      ) {
        return false;
      }
    }
    return true;
  };

  const handleOrderBookUpdate = useCallback((wsMessage: any) => {
    if (!wsMessage || !wsMessage.data) return;

    const payload = wsMessage.data;
    if (!payload.bids || !payload.asks) return;

    const toFiniteNumber = (value: unknown): number | null => {
      const n = typeof value === 'number' ? value : Number(value);
      return Number.isFinite(n) ? n : null;
    };

    const normalizeLevel = (level: any) => {
      const rawPrice = Array.isArray(level) ? level[0] : level?.price;
      const rawAmount = Array.isArray(level)
        ? level[1]
        : (level?.quantity ?? level?.volume ?? level?.amount);

      const price = toFiniteNumber(rawPrice);
      const amount = toFiniteNumber(rawAmount);

      if (price === null || amount === null) return null;
      return { price, amount };
    };

    const asksNormalized = payload.asks
      .map((ask: any) => normalizeLevel(ask))
      .filter((level: any): level is { price: number; amount: number } => level !== null);

    const bidsNormalized = payload.bids
      .map((bid: any) => normalizeLevel(bid))
      .filter((level: any): level is { price: number; amount: number } => level !== null);

    const asksSorted = asksNormalized
      .sort((a: any, b: any) => a.price - b.price)
      .slice(0, depthLimit);

    const bidsSorted = bidsNormalized
      .sort((a: any, b: any) => b.price - a.price)
      .slice(0, depthLimit);

    const maxVol = Math.max(
      ...asksSorted.map((x: any) => x.amount),
      ...bidsSorted.map((x: any) => x.amount),
      1,
    );

    const asksFinal: BookRow[] = asksSorted.map((ask: any, i: number) => ({
      key: `${ask.price}-${i}`,
      price: ask.price,
      amount: ask.amount,
      total: ask.price * ask.amount,
      depthWidth: (ask.amount / maxVol) * 100,
    }));

    const bidsFinal: BookRow[] = bidsSorted.map((bid: any, i: number) => ({
      key: `${bid.price}-${i}`,
      price: bid.price,
      amount: bid.amount,
      total: bid.price * bid.amount,
      depthWidth: (bid.amount / maxVol) * 100,
    }));

    while (asksFinal.length < depthLimit) {
      asksFinal.push({ key: `ask-pad-${asksFinal.length}`, price: '-', amount: '-', total: '-', depthWidth: 0 });
    }

    while (bidsFinal.length < depthLimit) {
      bidsFinal.push({ key: `bid-pad-${bidsFinal.length}`, price: '-', amount: '-', total: '-', depthWidth: 0 });
    }

    setAsks(prev => (rowsEqual(prev, asksFinal) ? prev : asksFinal));
    setBids(prev => (rowsEqual(prev, bidsFinal) ? prev : bidsFinal));

    if (bidsSorted.length > 0) {
      setCurrentPrice(prev => (prev === bidsSorted[0].price ? prev : bidsSorted[0].price));
    }
  }, []);

  useOrderBookWebSocket(wsSymbol, handleOrderBookUpdate);

  return (
    <div className="flex flex-col h-full bg-panel w-full text-xs font-mono select-none">
      <div className="flex justify-between text-muted mb-2 px-1 text-[10px] font-sans font-medium uppercase tracking-wider">
        <span>Price (INR)</span>
        <span>Amount</span>
        <span>Total</span>
      </div>
      
      {/* Asks (Red) */}
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col justify-end">
        {asks.map((ask, i) => (
          <div key={ask.key || `${ask.price}-${i}`} className="flex justify-between relative py-0.5 hover:bg-panel cursor-pointer group transition-colors">
            <div className="absolute right-0 top-0 bottom-0 bg-red-500/10 transition-all group-hover:bg-red-500/20" style={{ width: `${ask.depthWidth}%` }} />
            <span className="text-down z-10 pl-1">{typeof ask.price === 'number' ? ask.price.toFixed(2) : ask.price}</span>
            <span className="text-main z-10">{typeof ask.amount === 'number' ? ask.amount.toFixed(4) : ask.amount}</span>
            <span className="text-muted z-10 pr-1">{typeof ask.total === 'number' ? ask.total.toFixed(4) : ask.total}</span>
          </div>
        ))}
      </div>
      
      {/* Spread / Current Price */}
      <div className="py-2 flex items-center justify-between border-y border-main my-1 px-1 bg-transparent">
         <span className="text-up font-bold text-base flex items-center gap-1 font-mono">
          {currentPrice.toFixed(2)} 
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-up"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
         </span>
        <span className="text-muted line-through text-[10px] font-mono">{(currentPrice + 0.50).toFixed(2)}</span>
      </div>

      {/* Bids (Green) */}
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col justify-start">
        {bids.map((bid, i) => (
          <div key={bid.key || `${bid.price}-${i}`} className="flex justify-between relative py-0.5 hover:bg-panel cursor-pointer group transition-colors">
            <div className="absolute right-0 top-0 bottom-0 bg-green-500/10 transition-all group-hover:bg-green-500/20" style={{ width: `${bid.depthWidth}%` }} />
            <span className="text-up z-10 pl-1">{typeof bid.price === 'number' ? bid.price.toFixed(2) : bid.price}</span>
            <span className="text-main z-10">{typeof bid.amount === 'number' ? bid.amount.toFixed(4) : bid.amount}</span>
            <span className="text-muted z-10 pr-1">{typeof bid.total === 'number' ? bid.total.toFixed(4) : bid.total}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
