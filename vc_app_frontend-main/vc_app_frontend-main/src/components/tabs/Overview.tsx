import { Deal } from '../../types';

interface LoadingInputProps {
  type?: 'text' | 'textarea' | 'custom-field';
  className?: string;
  rows?: number;
}

function LoadingInput({ type = 'text', className = '', rows = 2 }: LoadingInputProps) {
  if (type === 'textarea') {
    return (
      <div className={`space-y-2 ${className}`}>
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-4 bg-gray-100 dark:bg-gray-700/30 rounded w-full animate-pulse" />
        ))}
      </div>
    );
  }

  if (type === 'custom-field') {
    return (
      <div className="flex items-center gap-4 p-2 bg-emerald-50/50 rounded-lg">
        <div className="w-1/3">
          <div className="h-4 bg-emerald-50 dark:bg-emerald-900/20 rounded w-24 animate-pulse" />
        </div>
        <div className="w-2/3">
          <div className="h-4 bg-emerald-50 dark:bg-emerald-900/20 rounded w-32 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className={`h-4 bg-gray-100 dark:bg-gray-700/30 rounded w-full animate-pulse ${className}`} />
  );
}

export const OverviewTab = ({ isDarkMode, deal, isLoading = false }: { isDarkMode: boolean; deal: Deal; isLoading?: boolean }) => {
  // Only show empty states if the deal has no API data
  const isEmpty = !deal.one_liner && !deal.description && !deal.business_model && !deal.traction_highlights;
  
  // Get company-specific content (fallback for demo companies)
  const getCompanyContent = (companyName: string) => {
    if (companyName === 'Quantum Leap Tech') {
      return {
        oneLiner: "Quantum Leap Tech is pioneering scalable quantum infrastructure and software to unlock real-world advantage in logistics, finance, and defense optimization.",
        description: "Quantum Leap Tech is a quantum computing and optimization company based in Canada and focused on bringing the power of quantum and quantum-inspired solutions into practical, high-impact industries today. Our proprietary quantum-classical hybrid platform accelerates decision-making for complex problems—ranging from supply chain logistics and financial portfolio optimization to national defense simulations—delivering results orders of magnitude faster than classical computing alone. With deep partnerships in academia and government labs, and commercial pilots across Fortune 500 firms, we're building the bridge from theoretical quantum breakthroughs to scalable enterprise outcomes. Quantum Leap Tech stands at the convergence of quantum science and operational advantage, delivering tomorrow's performance today.",
        businessModel: "Quantum Leap Tech generates revenue through enterprise SaaS subscriptions, quantum consulting engagements, and long-term government/defense contracts centered on proprietary quantum optimization tools and cloud-based platforms.",
        tractionHighlights: "• Developed a quantum-classical hybrid solver that outperformed classical methods by 23x in simulation benchmarks\n• Awarded $3.5M in DOE + DoD grants to develop quantum optimization for logistics and space operations\n• Closed 3 enterprise pilot programs in finance, aerospace, and energy sectors in under 9 months\n• Built strategic partnerships with IBM Q Network and two Tier 1 cloud providers\n• Published peer-reviewed research cited in Nature Quantum Technologies and adopted in academic curricula",
        customFields: [
          { name: "Target Market", value: "Enterprise & Government" },
          { name: "Deal Size", value: "$15M - $20M" }
        ]
      };
    } else if (companyName === 'CyberNova Systems') {
      return {
        oneLiner: "Cyber Nova Systems enables next-generation cyber resilience with AI-powered threat detection and autonomous response infrastructure for enterprise and defense.",
        description: "Cyber Nova Systems is an advanced cybersecurity technology company that builds intelligent threat detection and automated response platforms for critical infrastructure, enterprise networks, and national defense systems. Leveraging cutting-edge machine learning, real-time anomaly detection, and proprietary behavioral analysis algorithms, Cyber Nova protects against emerging digital threats with speed and precision. Our mission is to deliver cyber resilience at machine speed, ensuring business continuity and national security in a world of constantly evolving digital threats. With deployments across finance, energy, aerospace, and defense sectors, we are redefining how organizations respond to risk in the age of cyber warfare.",
        businessModel: "Cyber Nova Systems operates on a SaaS and hybrid-deployment model, selling AI-based cybersecurity platforms with recurring revenue via licensing, usage-based analytics modules, and managed threat response services.",
        tractionHighlights: "• Secured $1.8M in government and enterprise pilot contracts in under 12 months\n• Achieved 98.7% threat detection accuracy across real-world attack simulations\n• Strategic partnerships with two major defense primes and one NATO-aligned cyber operations center\n• Grew annual recurring revenue (ARR) by 6x YoY, hitting $850k in 18 months\n• Active deployments in 7 critical infrastructure sectors, including energy grids and aerospace communications",
        customFields: [
          { name: "Target Market", value: "Enterprise & Defense" },
          { name: "Deal Size", value: "$1.5M - $2.5M" }
        ]
      };
    } else if (companyName === 'FIXD') {
      return {
        oneLiner: "FIXD turns any car into a smart car with a plug-and-play sensor and app that detects vehicle issues, explains them in plain English, and helps you avoid costly repairs.",
        description: "FIXD is transforming car ownership by bridging the gap between vehicle diagnostics and consumer understanding. Headquartered in Atlanta, FIXD offers a Bluetooth-enabled sensor that plugs into a vehicle's OBD-II port and pairs with a mobile app to translate complex engine codes into simple, understandable terms. It empowers drivers to make informed decisions about maintenance and repairs, track their vehicle health over time, and avoid unnecessary costs at the mechanic. With millions of sensors sold, FIXD is not just a device—it's a growing platform for automotive health, preventative maintenance, and consumer empowerment. Whether you're managing a single vehicle or an entire family fleet, FIXD gives you peace of mind on the road.",
        businessModel: "FIXD sells its diagnostic sensors direct-to-consumer with a freemium app model, offering paid subscriptions for premium features like real-time maintenance alerts, mechanic support, and predictive diagnostics.",
        tractionHighlights: "• Over 3 million FIXD sensors sold across the U.S. and international markets\n• Rated a top 10 automotive app on both iOS and Android, with over 100K+ reviews\n• Developed a successful subscription tier with advanced diagnostics, maintenance tracking, and live support\n• Achieved 8-figure annual revenue through a mix of hardware sales and app subscriptions",
        customFields: [
          { name: "Target Market", value: "Consumer Automotive" },
          { name: "Deal Size", value: "$1.5M - $2M" }
        ]
      };
    } else if (companyName === 'Bytecraft Solutions') {
      return {
        oneLiner: "Bytecraft Solutions empowers software teams with AI-driven code intelligence that accelerates development cycles, enhances code quality, and reduces technical debt across enterprise codebases.",
        description: "Bytecraft Solutions is pioneering the next generation of software development tools through advanced AI and machine learning technologies. Based in Silicon Valley, our platform integrates seamlessly into existing development workflows to provide real-time code analysis, intelligent refactoring suggestions, and automated quality assurance. By leveraging deep learning models trained on millions of lines of code, Bytecraft identifies potential vulnerabilities, performance bottlenecks, and maintainability issues before they reach production. Our solution scales from individual developers to enterprise teams managing complex, multi-repository architectures. With proven ROI metrics showing 40% faster development cycles and 60% reduction in post-deployment bugs, Bytecraft is transforming how modern software is built, maintained, and scaled.",
        businessModel: "Bytecraft operates on a SaaS model with tiered subscriptions based on team size, repository count, and advanced features including enterprise security, custom integrations, and dedicated support channels.",
        tractionHighlights: "• Achieved 127% month-over-month growth in Q4 2023 with strong enterprise adoption\n• Currently serving 50+ enterprise customers including Fortune 500 companies\n• $2.1M ARR as of January 2024 with 98% customer retention rate\n• Reduced average development cycle time by 40% and post-deployment bugs by 60%\n• Featured in TechCrunch, selected for Y Combinator W24 batch, and recognized as 'Rising Star' in developer tools",
        customFields: [
          { name: "Target Market", value: "Enterprise Software Teams" },
          { name: "Deal Size", value: "$1.5M - $2M" }
        ]
      };
    } else {
      // Default content for other companies
      return {
        oneLiner: "AI-powered software development platform that automates code review and optimization",
        description: "A revolutionary platform that transforms how software teams work through intelligent code analysis and optimization.",
        businessModel: "SaaS subscription with tiered pricing based on team size and repository count",
        tractionHighlights: "• Strong growth trajectory\n• Growing customer base\n• Positive user feedback\n• Market recognition",
        customFields: [
          { name: "Target Market", value: "Software Teams" },
          { name: "Deal Size", value: "$1.5M - $2M" }
        ]
      };
    }
  };
  
  // Use API data directly, with fallback to hardcoded content for specific companies during development
  const getDisplayContent = () => {
    // If we have API data, use it
    if (deal.one_liner || deal.description || deal.business_model || deal.traction_highlights) {
      return {
        oneLiner: deal.one_liner || "",
        description: deal.description || "",
        businessModel: deal.business_model || "",
        tractionHighlights: deal.traction_highlights || "",
        customFields: deal.customFields ? Object.entries(deal.customFields).map(([key, value]) => ({
          name: key,
          value: String(value)
        })) : []
      };
    }
    
    // Fallback to hardcoded content for demo companies if no API data
    return getCompanyContent(deal.title);
  };
  
  const companyContent = getDisplayContent();
  
  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-semibold mb-4">Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 md:col-span-2">
            <label className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'} font-medium`}>One-Liner</label>
            {isLoading ? (
              <LoadingInput />
            ) : (
              <input
                type="text"
                defaultValue={isEmpty ? "" : companyContent.oneLiner}
                placeholder="Enter a brief one-liner description"
                className={`w-full px-0 ${isDarkMode ? 'text-gray-200 bg-gray-800 placeholder-gray-500' : 'text-gray-800 bg-transparent placeholder-gray-400'} focus:outline-none`}
                autoComplete="off"
                autoCorrect="off"
                spellCheck="false"
              />
            )}
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'} font-medium`}>Description</label>
            {isLoading ? (
              <LoadingInput type="textarea" rows={6} />
            ) : (
              <textarea
                defaultValue={isEmpty ? "" : companyContent.description}
                placeholder="Enter a detailed description of the company and its solution..."
                className={`w-full px-0 ${isDarkMode ? 'text-gray-200 bg-gray-800 placeholder-gray-500' : 'text-gray-800 bg-transparent placeholder-gray-400'} focus:outline-none resize-none border rounded-lg pl-2 p-2`}
                autoComplete="off"
                autoCorrect="off"
                spellCheck="false"
                rows={6}
              />
            )}
          </div>

          <div className="space-y-2">
            <div className="space-y-2 mb-4">
              <label className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'} font-medium`}>Business Model</label>
              {isLoading ? (
                <LoadingInput type="textarea" rows={2} />
              ) : (
                <textarea
                  defaultValue={isEmpty ? "" : companyContent.businessModel}
                  placeholder="Describe the business model and revenue structure..."
                  className={`w-full px-0 ${isDarkMode ? 'text-gray-200 bg-gray-800 placeholder-gray-500' : 'text-gray-800 bg-transparent placeholder-gray-400'} focus:outline-none resize-none`}
                  rows={2}
                />
              )}
            </div>
            <div className="space-y-2">
              <label className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'} font-medium`}>Traction Highlights</label>
              {isLoading ? (
                <LoadingInput type="textarea" rows={5} />
              ) : (
                <textarea
                  defaultValue={isEmpty ? "" : companyContent.tractionHighlights}
                  placeholder="• Key metrics and achievements&#10;• Customer traction&#10;• Revenue milestones&#10;• Notable partnerships or press"
                  className={`w-full px-0 ${isDarkMode ? 'text-gray-200 bg-gray-800 placeholder-gray-500' : 'text-gray-800 bg-transparent placeholder-gray-400'} focus:outline-none resize-none`}
                  rows={5}
                  spellCheck="false"
                  autoCorrect="off"
                  autoComplete="off"
                />
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'} font-medium`}>Custom Fields</label>
            <div className={`space-y-2 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} p-4 rounded-lg`}>
              {isLoading ? (
                <div className="space-y-2">
                  <LoadingInput type="custom-field" />
                  <LoadingInput type="custom-field" />
                </div>
              ) : isEmpty ? (
                <div className={`flex items-center justify-center gap-3 p-4 border rounded-lg border-dashed ${
                  isDarkMode ? 'border-gray-600 text-gray-400' : 'border-gray-300 text-gray-500'
                }`}>
                  <span className="text-sm">No custom fields added</span>
                </div>
              ) : (
                <>
                  {companyContent.customFields.map((field: { name: string; value: string }, index: number) => (
                    <div key={index} className="flex items-center gap-4 p-2 bg-emerald-100 rounded-lg hover:bg-emerald-200">
                      <div className="w-1/3">
                        <input
                          type="text"
                          defaultValue={field.name}
                          className={`w-full text-sm text-gray-800 bg-transparent focus:outline-none`}
                          placeholder="Field name"
                        />
                      </div>
                      <div className="w-2/3">
                        <input
                          type="text"
                          defaultValue={field.value}
                          className={`w-full text-sm text-gray-800 bg-transparent focus:outline-none`}
                          placeholder="Field value"
                        />
                      </div>
                    </div>
                  ))}
                </>
              )}
              <button 
                disabled={isLoading}
                className={`text-sm ${isDarkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-600 hover:text-gray-800'} mt-2 ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                + Add field
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}