import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from 'recharts';

// Interactive line chart of a product's price history. Falls back to a single
// point (current price) when no history exists yet.
export default function PriceChart({ history, currentPrice }) {
  const data = useMemo(() => {
    if (history && history.length) {
      return history.map((h) => ({
        time: new Date(h.timestamp).toLocaleString(),
        price: h.price,
      }));
    }
    return [{ time: 'Now', price: currentPrice }];
  }, [history, currentPrice]);

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 20, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="time" tick={{ fontSize: 11 }} stroke="#94a3b8" />
          <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" domain={['auto', 'auto']} />
          <Tooltip
            formatter={(v) => [`$${Number(v).toFixed(2)}`, 'Price']}
            contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }}
          />
          <Line
            type="monotone"
            dataKey="price"
            stroke="#2563eb"
            strokeWidth={2}
            dot={{ r: 3, fill: '#2563eb' }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
