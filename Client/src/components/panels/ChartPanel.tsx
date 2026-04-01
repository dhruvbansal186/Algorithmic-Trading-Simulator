import { createChart, IChartApi, CrosshairMode, LineStyle } from 'lightweight-charts';
import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { Crosshair, Type, Minus, Settings, BarChart2, Grid } from 'lucide-react';
import { useTradeWebSocket } from '../../hooks/useTrade'; // Verify this path!
import { API_BASE_URL } from '../../config';

interface ChartPanelProps {
  darkMode: boolean;
  timeframe?: string;
  symbol: string;
}

export function ChartPanel({ darkMode, timeframe = '1s', symbol }: ChartPanelProps) {
  const wsSymbol = useMemo(() => {
    const symbolMap: Record<string, string> = {
      'BTC/INR': 'BANK',
      'ETH/INR': 'TECH',
      'SOL/INR': 'MEME',
    };

    return symbolMap[symbol] ?? symbol;
  }, [symbol]);
  
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  
  const seriesRef = useRef<any>(null); 
  const volumeSeriesRef = useRef<any>(null);

  const [activeTool, setActiveTool] = useState<'cursor' | 'text' | 'priceLine'>('cursor');
  const [chartType, setChartType] = useState<'candlestick' | 'line'>('candlestick');
  const [showGrid, setShowGrid] = useState(true);
  const activeToolRef = useRef(activeTool);
  const markersRef = useRef<any[]>([]);
  const [wsEnabled, setWsEnabled] = useState(false);

  useEffect(() => {
    activeToolRef.current = activeTool;
  }, [activeTool]);

  // ==========================================================
  // THE DIRECT WIRE: High-Frequency Data Catcher
  // ==========================================================
  const handleLiveTick = useCallback((wsMessage: any) => {
    if (!seriesRef.current || !volumeSeriesRef.current || !wsMessage) return;

    const normalizeCandle = (raw: any) => {
      const timeValue = raw?.bucket_time ?? raw?.bucket ?? raw?.time;
      if (!timeValue) return null;

      const timeInSeconds = typeof timeValue === 'number'
        ? Math.floor(timeValue)
        : Math.floor(new Date(timeValue).getTime() / 1000);

      const open = Number(raw?.open);
      const high = Number(raw?.high);
      const low = Number(raw?.low);
      const close = Number(raw?.close);
      const volume = Number(raw?.volume ?? 0);

      if (!Number.isFinite(timeInSeconds) || !Number.isFinite(open) || !Number.isFinite(high) || !Number.isFinite(low) || !Number.isFinite(close)) {
        return null;
      }

      return { timeInSeconds, open, high, low, close, volume };
    };

    const updateSingle = (raw: any) => {
      const candle = normalizeCandle(raw);
      if (!candle) return;

      const isUp = candle.close >= candle.open;

      if (chartType === 'candlestick') {
        seriesRef.current.update({
          time: candle.timeInSeconds as any,
          open: candle.open,
          high: candle.high,
          low: candle.low,
          close: candle.close,
        });
      } else {
        seriesRef.current.update({
          time: candle.timeInSeconds as any,
          value: candle.close,
        });
      }

      volumeSeriesRef.current.update({
        time: candle.timeInSeconds as any,
        value: candle.volume,
        color: isUp ? 'rgba(34, 197, 94, 0.4)' : 'rgba(239, 68, 68, 0.4)',
      });
    };

    try {
      const topic = wsMessage?.topic as string | undefined;
      const payload = wsMessage?.data ?? wsMessage;

      // Historical is loaded via REST before websocket starts.
      if (topic?.endsWith(':historical')) {
        return;
      }

      if (Array.isArray(payload)) {
        payload.forEach(updateSingle);
        return;
      }

      updateSingle(payload);
    } catch (error) {
      console.error('Live chart update failed:', error);
    }
  }, [chartType]);
  
  // Connect websocket only after historical candles are loaded.
  useTradeWebSocket(wsSymbol, handleLiveTick, wsEnabled);

  useEffect(() => {
    if (!seriesRef.current || !volumeSeriesRef.current) return;

    const loadHistorical = async () => {
      setWsEnabled(false);

      try {
        const tf = timeframe === '5s' ? '5s' : '1s';
        const res = await fetch(`${API_BASE_URL}/candles/${wsSymbol}/${tf}`);
        const body = await res.json();
        const historicalData = Array.isArray(body?.data) ? body.data : [];

        const formattedData = historicalData
          .map((candle: any) => {
            const rawTime = candle?.bucket_time ?? candle?.bucket ?? candle?.timestamp ?? candle?.time;
            const t = typeof rawTime === 'number'
              ? Math.floor(rawTime / (rawTime > 9999999999 ? 1000 : 1))
              : Math.floor(new Date(rawTime).getTime() / 1000);

            const open = Number(candle?.open);
            const high = Number(candle?.high);
            const low = Number(candle?.low);
            const close = Number(candle?.close);
            const volume = Number(candle?.volume ?? 0);

            if (!Number.isFinite(t) || !Number.isFinite(open) || !Number.isFinite(high) || !Number.isFinite(low) || !Number.isFinite(close)) {
              return null;
            }

            return { time: t, open, high, low, close, volume };
          })
          .filter((c: any) => c !== null)
          .sort((a: any, b: any) => a.time - b.time);

        if (chartType === 'candlestick') {
          seriesRef.current.setData(formattedData.map((c: any) => ({
            time: c.time as any,
            open: c.open,
            high: c.high,
            low: c.low,
            close: c.close,
          })));
        } else {
          seriesRef.current.setData(formattedData.map((c: any) => ({
            time: c.time as any,
            value: c.close,
          })));
        }

        volumeSeriesRef.current.setData(formattedData.map((c: any) => ({
          time: c.time as any,
          value: c.volume,
          color: c.close >= c.open ? 'rgba(34, 197, 94, 0.4)' : 'rgba(239, 68, 68, 0.4)',
        })));

        console.log('Historical candles loaded:', formattedData.length);
      } catch (error) {
        console.error('Failed to load historical candles:', error);
        seriesRef.current.setData([]);
        volumeSeriesRef.current.setData([]);
      } finally {
        setWsEnabled(true);
      }
    };

    loadHistorical();
  }, [wsSymbol, timeframe, chartType]);

  // ==========================================================
  // Create Chart (Runs ONCE on load)
  // ==========================================================
  useEffect(() => {
    if (!chartContainerRef.current) return;
    markersRef.current = [];

    const chart = createChart(chartContainerRef.current, {
      layout: { background: { color: 'transparent' }, textColor: darkMode ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' },
      grid: {
        vertLines: { color: showGrid ? (darkMode ? '#1E1E1E' : '#e0e0e0') : 'transparent', style: LineStyle.Solid },
        horzLines: { color: showGrid ? (darkMode ? '#1E1E1E' : '#e0e0e0') : 'transparent', style: LineStyle.Solid },
      },
      timeScale: { borderColor: darkMode ? '#1E1E1E' : '#e0e0e0', timeVisible: true, secondsVisible: false },
      rightPriceScale: { borderColor: darkMode ? '#1E1E1E' : '#e0e0e0' },
      crosshair: { mode: CrosshairMode.Normal },
      autoSize: true,
    });

    chartRef.current = chart;

    let mainSeries;
    if (chartType === 'candlestick') {
      mainSeries = chart.addCandlestickSeries({
        upColor: darkMode ? '#22c55e' : '#16a34a', downColor: darkMode ? '#ef4444' : '#dc2626', borderVisible: false,
        wickUpColor: darkMode ? '#22c55e' : '#16a34a', wickDownColor: darkMode ? '#ef4444' : '#dc2626',
      });
    } else {
      mainSeries = chart.addLineSeries({ color: darkMode ? '#ffffff' : '#111111', lineWidth: 2 });
    }
    
    seriesRef.current = mainSeries;
    const volumeSeries = chart.addHistogramSeries({ color: '#26a69a', priceFormat: { type: 'volume' }, priceScaleId: '' });
    volumeSeriesRef.current = volumeSeries;
    chart.priceScale('').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });

    // We initialize the chart with absolutely nothing so it waits for real data.
    mainSeries.setData([]);
    volumeSeries.setData([]);

    const handleResize = () => chart.applyOptions({ width: chartContainerRef.current?.clientWidth });
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [darkMode, chartType, timeframe, showGrid]);

  return (
    <div className="flex w-full h-full bg-panel font-sans">
      <div className="w-12 shrink-0 border-r border-main flex flex-col items-center py-2 gap-3 bg-panel transition-colors">
        <button onClick={() => setActiveTool('cursor')} className={`p-2 rounded-md transition-all border ${activeTool === 'cursor' ? 'bg-main text-main border-white/20' : 'text-muted hover:text-main hover:bg-main/50 border-transparent'}`} title="Cursor"><Crosshair size={18} /></button>
        <button onClick={() => setActiveTool('text')} className={`p-2 rounded-md transition-all border ${activeTool === 'text' ? 'bg-main text-main border-white/20' : 'text-muted hover:text-main hover:bg-main/50 border-transparent'}`} title="Add Text Marker"><Type size={18} /></button>
        <button onClick={() => setActiveTool('priceLine')} className={`p-2 rounded-md transition-all border ${activeTool === 'priceLine' ? 'bg-main text-main border-white/20' : 'text-muted hover:text-main hover:bg-main/50 border-transparent'}`} title="Horizontal Price Line"><Minus size={18} /></button>
        <button onClick={() => setShowGrid(!showGrid)} className={`p-2 rounded-md transition-all border ${showGrid ? 'bg-main text-main border-white/20' : 'text-muted hover:text-main hover:bg-main/50 border-transparent'}`} title="Toggle Grid"><Grid size={18} /></button>
        <div className="w-6 border-t border-main/50 my-1" />
        <div className="mt-auto flex flex-col gap-2">
          <button onClick={() => setChartType(t => t === 'candlestick' ? 'line' : 'candlestick')} className={`p-2 rounded-md transition-all border ${chartType === 'line' ? 'bg-main text-main border-white/20' : 'text-muted hover:text-main hover:bg-main/50 border-transparent'}`} title="Toggle Chart Type (Candles/Line)"><BarChart2 size={18} /></button>
          <button className="p-2 rounded-md transition-all border text-muted hover:text-main hover:bg-main/50 border-transparent" title="Settings"><Settings size={18} /></button>
        </div>
      </div>
      <div ref={chartContainerRef} className="flex-1 min-w-0 h-full" />
    </div>
  );
}