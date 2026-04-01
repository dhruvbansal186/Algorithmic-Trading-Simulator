import { useState, ReactNode, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { TopNav } from './TopNav';
import { SideNav } from './SideNav';
import { MOCK_MARKETS, MOCK_POSITIONS, MarketPair, Position } from '../../data/mockData'; 
import { API_BASE_URL } from '../../config';

interface LayoutProps {
  children?: ReactNode;
  darkMode: boolean;
  toggleDarkMode: () => void;
  onLogout: () => void;
}

export interface DashboardContextType {
  activeSymbol: string;
  setActiveSymbol: (symbol: string) => void;
  markets: MarketPair[];
  positions: Position[];
  watchlist: string[];
  toggleWatchlist: (symbol: string) => void;
}

export function Layout({ darkMode, toggleDarkMode, onLogout }: LayoutProps) {
  const navigate = useNavigate();
  
  // 1. Initialize global state using your mock data
  const [activeSymbol, setActiveSymbol] = useState(MOCK_MARKETS[0].symbol);
  const [markets, setMarkets] = useState<MarketPair[]>(MOCK_MARKETS);
  const [positions, setPositions] = useState<Position[]>(MOCK_POSITIONS);
  // ... existing states ...
  const [watchlist, setWatchlist] = useState<string[]>(['BTC/INR', 'SOL/INR']); // default watched items

  // 2. Add the toggle function
  const toggleWatchlist = (symbol: string) => {
    setWatchlist(prev => 
      prev.includes(symbol) 
        ? prev.filter(s => s !== symbol) 
        : [...prev, symbol]
    );
  };

  useEffect(() => {
    const symbolMap: Record<string, string> = {
      BANK: 'BTC/INR',
      TECH: 'ETH/INR',
      MEME: 'SOL/INR',
    };

    const iconMap: Record<string, { icon: string; iconColor: string; name: string }> = {
      BANK: { icon: 'B', iconColor: 'bg-up', name: 'Bitcoin' },
      TECH: { icon: 'E', iconColor: 'bg-main border border-main', name: 'Ethereum' },
      MEME: { icon: 'S', iconColor: 'bg-main border border-main', name: 'Solana' },
    };

    const formatINR = (n: number) =>
      `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const toMarketPair = (asset: any): MarketPair | null => {
      const tickerRaw = String(asset?.ticker ?? asset?.symbol ?? '').trim();
      if (!tickerRaw) return null;

      const startPrice = Number(asset?.start_price ?? asset?.price ?? 0);
      const safePrice = Number.isFinite(startPrice) ? startPrice : 0;

      const mappedSymbol = symbolMap[tickerRaw] ?? (tickerRaw.includes('/') ? tickerRaw : `${tickerRaw}/INR`);
      const visual = iconMap[tickerRaw] ?? {
        icon: tickerRaw.slice(0, 1).toUpperCase(),
        iconColor: 'bg-main border border-main',
        name: tickerRaw,
      };

      return {
        symbol: mappedSymbol,
        name: String(asset?.name ?? visual.name),
        price: formatINR(safePrice),
        change: '+0.00%',
        high: formatINR(safePrice),
        low: formatINR(safePrice),
        isPositive: true,
        icon: visual.icon,
        iconColor: visual.iconColor,
      };
    };

    const loadAssets = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/assets`);
        if (!res.ok) return;

        const body = await res.json();
        const rawAssets = Array.isArray(body?.data) ? body.data : [];
        const mapped = rawAssets
          .map((asset: any) => toMarketPair(asset))
          .filter((pair: MarketPair | null): pair is MarketPair => pair !== null);

        if (mapped.length === 0) return;

        setMarkets(mapped);
        setActiveSymbol(prev => (mapped.some(m => m.symbol === prev) ? prev : mapped[0].symbol));
      } catch {
        // Keep mock markets if backend assets route is unavailable.
      }
    };

    loadAssets();
  }, []);

  
  return (
    <div className="min-h-screen flex transition-colors duration-300 bg-main text-main font-sans">
      <SideNav onLogout={onLogout} />
      
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* Pass ONLY what TopNav needs */}
        <TopNav 
          darkMode={darkMode} 
          toggleDarkMode={toggleDarkMode} 
          onLogout={onLogout} 
          onProfileClick={() => navigate('/app/portfolio')}
          activeSymbol={activeSymbol}
          onSymbolChange={setActiveSymbol}
          markets={markets} // TopNav uses this for the search dropdown
        />
        
        <main className="flex-1 p-2 overflow-auto md:overflow-hidden flex gap-2 w-full max-w-[1600px] mx-auto">
          {/* 2. Pass everything down through the Outlet context */}
          <Outlet context={{ activeSymbol, setActiveSymbol, markets, positions,watchlist ,toggleWatchlist } satisfies DashboardContextType} />
        </main>
      </div>
    </div>
  );
}