import { ArrowLeft } from 'lucide-react';
import { Deal } from '../../types';

function formatMillions(amount: number) {
  if (!amount) return 'Not available';
  return `$${(amount / 1_000_000).toFixed(1)}M`;
}

export const FinancialsTab = ({ isDarkMode, deal }: { isDarkMode: boolean; deal: Deal }) => {
  // Only show empty states if the deal has no operational data (exclude industry and stage since they're populated during creation)
  const isEmpty = !deal.amount && !deal.location;
    return (
    <div className="space-y-8">
      <div>
        <h2 className="font-semibold mb-4">Financial Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className={`bg-gray-50 rounded-lg p-4 ${isDarkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
            <div className="text-sm text-gray-500 mb-1">Annual Revenue</div>
            <div className="text-xl font-semibold">{isEmpty ? "Not available" : formatMillions(deal.amount || 0)}</div>
            {!isEmpty && (
              <div className="text-xs text-emerald-500 flex items-center gap-1 mt-1">
                <ArrowLeft className="w-3 h-3 rotate-45" />
                +127% vs last year
              </div>
            )}
          </div>
          <div className={`bg-gray-50 rounded-lg p-4 ${isDarkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
            <div className="text-sm text-gray-500 mb-1">Burn Rate</div>
            <div className="text-xl font-semibold">{isEmpty ? "Not available" : "$180K/mo"}</div>
            {!isEmpty && <div className="text-xs text-gray-500 mt-1">18 months runway</div>}
          </div>
          <div className={`bg-gray-50 rounded-lg p-4 ${isDarkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
            <div className="text-sm text-gray-500 mb-1">Valuation</div>
            <div className="text-xl font-semibold">{isEmpty ? "Not available" : "$45M"}</div>
            {!isEmpty && <div className="text-xs text-gray-500 mt-1">Pre-money</div>}
          </div>
        </div>

        <div className="mt-8 space-y-6">
          <div>
            <h3 className="text-sm font-medium text-gray-600 mb-3">Key Metrics</h3>
            {isEmpty ? (
              <div className={`flex items-center justify-center gap-3 p-4 border rounded-lg border-dashed ${
                isDarkMode ? 'border-gray-600 text-gray-400' : 'border-gray-300 text-gray-500'
              }`}>
                <span className="text-sm">No financial metrics available</span>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="text-sm">Customer Acquisition Cost (CAC)</div>
                  <div className="font-medium">$2,500</div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="text-sm">Lifetime Value (LTV)</div>
                  <div className="font-medium">$25,000</div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="text-sm">Gross Margin</div>
                  <div className="font-medium">82%</div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="text-sm">Net Revenue Retention</div>
                  <div className="font-medium">118%</div>
                </div>
              </div>
            )}
          </div>

          <div>
            <h3 className="text-sm font-medium text-gray-600 mb-3">Funding History</h3>
            {isEmpty ? (
              <div className={`flex items-center justify-center gap-3 p-4 border rounded-lg border-dashed ${
                isDarkMode ? 'border-gray-600 text-gray-400' : 'border-gray-300 text-gray-500'
              }`}>
                <span className="text-sm">No funding history available</span>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="text-sm">Seed Round (2023)</div>
                  <div className="font-medium">$3.5M</div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="text-sm">Pre-seed (2022)</div>
                  <div className="font-medium">$750K</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
