import React from 'react';
import { Card, CardContent } from '../cards/card';
import {
  PieChart as PieChartComp,
  Pie,
  Cell,
  Legend,
  ResponsiveContainer
} from "recharts";
import { PieChart } from "lucide-react";

const capitalData = [
  { name: "Deployed", value: 15.8 },
  { name: "Remaining", value: 18.7 },
];

const industryColors: Record<string, string> = {
  Fintech: "#8884d8",
  Healthtech: "#82ca9d",
  AI: "#ffc658",
  Climate: "#ff8042"
};

interface PieGraphProps {
  isDarkMode?: boolean;
}

export const PieGraph: React.FC<PieGraphProps> = ({ isDarkMode = false }) => {
  return (
    <Card className={isDarkMode ? 'bg-gray-800 border-gray-700' : ''}>
      <CardContent className="p-4">
        <h3 className={`text-lg font-semibold mb-2 flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
          <PieChart size={18}/> Capital Allocation
        </h3>
        <ResponsiveContainer width="100%" height={200}>
          <PieChartComp>
            <Pie data={capitalData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label>
              {capitalData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={Object.values(industryColors)[index % 4]} />
              ))}
            </Pie>
            <Legend />
          </PieChartComp>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};
