import React from 'react';
import { PageBase } from '../components/page/PageBase';
import { PageHeader } from '../components/page/PageHeader';

export default function Documentation({ isDarkMode }: { isDarkMode: boolean }) {
  return (
    <PageBase isDarkMode={isDarkMode}>
      <PageHeader isDarkMode={isDarkMode} title="Documentation"/>
      <div className="flex flex-col h-full overflow-hidden max-w-6xl mx-auto my-8 px-4 sm:px-6 lg:px-8">
        {/* Quick navigation boxes */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          <div className={`p-4 border rounded-lg shadow hover:shadow-md transition-shadow ${isDarkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
            <h3 className="font-semibold mb-2">Getting Started</h3>
            <p className="text-sm text-gray-600">Quick setup guide and basics</p>
          </div>
          <div className={`p-4 border rounded-lg shadow hover:shadow-md transition-shadow ${isDarkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
            <h3 className="font-semibold mb-2">Installation</h3>
            <p className="text-sm text-gray-600">Setup instructions</p>
          </div>
          <div className={`p-4 border rounded-lg shadow hover:shadow-md transition-shadow ${isDarkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
            <h3 className="font-semibold mb-2">Basic Usage</h3>
            <p className="text-sm text-gray-600">Core features guide</p>
          </div>
          <div className={`p-4 border rounded-lg shadow hover:shadow-md transition-shadow ${isDarkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
            <h3 className="font-semibold mb-2">API Reference</h3>
            <p className="text-sm text-gray-600">Complete API documentation</p>
          </div>
        </div>

        <section className="mb-12">
          <h2 className={`text-2xl font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Getting Started</h2>
          <p className={`text-gray-700 leading-relaxed ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.
          </p>
        </section>

        <section className="mb-12">
          <h2 className={`text-2xl font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Installation</h2>
          <pre className={`bg-gray-50 p-4 rounded-lg overflow-x-auto ${isDarkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
            <code className="text-sm">
              npm install your-package-name
            </code>
          </pre>
        </section>

        <section className="mb-12">
          <h2 className={`text-2xl font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Basic Usage</h2>
          <p className={`text-gray-700 mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Lorem ipsum dolor sit amet, consectetur adipiscing elit:</p>
          <ul className={`list-disc pl-6 space-y-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            <li>Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua</li>
            <li>Ut enim ad minim veniam, quis nostrud exercitation ullamco</li>
            <li>Duis aute irure dolor in reprehenderit in voluptate velit esse</li>
          </ul>
        </section>

        <section className="mb-12">
          <h2 className={`text-2xl font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>API Reference</h2>
          <p className={`text-gray-700 mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
          </p>
          {/* Add API documentation content here */}
        </section>
      </div>
    </PageBase>
  );
};
