import { getContributionsData } from '../../data';
import Calendar from 'react-github-contribution-calendar';

export function Contributions({ isDarkMode }: { isDarkMode: boolean }) {
  const { values, until } = getContributionsData();
  return (
    <div className="w-full">
      <h3 className={`text-lg font-semibold mb-6 text-center ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
        Contributions
      </h3>
      <div className="flex justify-center">
        <Calendar 
          values={values} 
          until={until} 
          panelColors={[
            '#f0fdf4',
            '#86efac',
            '#4ade80',
            '#22c55e',
            '#16a34a'
          ]}
          weekLabelAttributes={{}}
          monthLabelAttributes={{}}
          panelAttributes={{}}
        />
      </div>
    </div>
  );
}