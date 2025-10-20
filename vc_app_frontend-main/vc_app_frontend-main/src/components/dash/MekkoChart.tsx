import React from 'react';
import { Card, CardContent } from '../cards/card';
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
import { Briefcase } from "lucide-react";
import { mekkoChartData, industryColors } from '../../data';

interface MekkoChartProps {
  isDarkMode?: boolean;
}

export const MekkoChart: React.FC<MekkoChartProps> = ({ isDarkMode = false }) => {
  return (
    <Card className={isDarkMode ? 'bg-gray-800 border-gray-700' : ''}>
      <CardContent className="p-4">
        <h3 className={`text-lg font-semibold mb-2 flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
          <Briefcase size={18}/> Industry Composition by Stage
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart data={mekkoChartData}>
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
      </CardContent>
    </Card>
  );
}; 