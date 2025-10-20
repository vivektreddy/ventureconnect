import React from 'react';
import {
  ComposedChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";
import { industryChartData, industryColors } from '../../data';

interface IndustryCompositionChartProps {
  isDarkMode?: boolean;
}

export const IndustryCompositionChart: React.FC<IndustryCompositionChartProps> = ({ isDarkMode = false }) => {
  return (
    <div className={isDarkMode ? 'bg-gray-800 border-gray-700 rounded-lg p-4' : ''}>
      <ResponsiveContainer width="100%" height={220}>
        <ComposedChart data={industryChartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="stage" />
          <YAxis />
          <Tooltip />
          {Object.keys(industryColors).map((industry) => (
            <Bar
              key={industry}
              dataKey={industry}
              stackId="a"
              fill={industryColors[industry]}
              name={industry}
            />
          ))}
          <Legend />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}; 