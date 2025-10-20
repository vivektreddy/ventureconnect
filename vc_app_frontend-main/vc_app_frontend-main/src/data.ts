import type { Column, CalendarEvent, RecentDeal, Deal } from './types';
import { Clock, FileText, TimerReset, Archive, CalendarDays, UserCheck } from 'lucide-react';

// Helper function to generate random date within last 4 weeks
function getRandomDateBetween3DaysAnd4WeeksAgo(): Date {
  const now = new Date();
  const minAgo = 4 * 7 + 3; // 8 weeks + 3 days = 59 days
  const maxAgo = 3;         // 3 days ago
  const minDate = new Date(now.getTime() - minAgo * 24 * 60 * 60 * 1000);
  const maxDate = new Date(now.getTime() - maxAgo * 24 * 60 * 60 * 1000);
  const randomTime = minDate.getTime() + Math.random() * (maxDate.getTime() - minDate.getTime());
  return new Date(randomTime);
}

// Helper function to generate created date (2-12 months before last updated)
function getCreatedDate(lastUpdated: Date): Date {
  const minMonthsAgo = 2;
  const maxMonthsAgo = 12;
  const randomMonths = minMonthsAgo + Math.random() * (maxMonthsAgo - minMonthsAgo);
  return new Date(lastUpdated.getTime() - randomMonths * 30 * 24 * 60 * 60 * 1000);
}

// Helper function to get a random stage
function getRandomStage() {
  const stages = ['Pre-seed', 'Seed', 'Series A', 'Series B+'];
  return stages[Math.floor(Math.random() * stages.length)];
}

// Helper function to get a random avatar color (excluding blue for non-user)
function getRandomAvatarColor(name: string) {
  if (name === 'Drew Hockstein') return 'bg-blue-500';
  const colors = [
    'bg-green-500', 'bg-purple-500', 'bg-red-500', 'bg-yellow-500', 'bg-pink-500', 'bg-gray-400', 'bg-indigo-500', 'bg-orange-500', 'bg-teal-500', 'bg-cyan-500'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

export const initialData: Column[] = [
  {
    id: 'inbound',
    title: 'Inbound',
    totalAmount: 12500,
    deals: [
      {
        id: '1',
        source: 'Inbound',
        title: 'Bytecraft Solutions',
        industry: '',
        location: '',
        contact: {
          name: 'Alex Morgan',
          initials: 'AM',
          avatarColor: getRandomAvatarColor('Alex Morgan')
        },
        metrics: [],
        stage: '',
        diligenceStage: 'INITIAL SCREEN',
        createdDate: getCreatedDate(getRandomDateBetween3DaysAnd4WeeksAgo()),
        lastUpdated: getRandomDateBetween3DaysAnd4WeeksAgo()
      },
      {
        id: '2',
        source: 'VC',
        title: 'Quantum Leap Tech',
        industry: '',
        location: '',
        contact: {
          name: 'Jordan Kim',
          initials: 'JK',
          avatarColor: getRandomAvatarColor('Jordan Kim')
        },
        metrics: [],
        stage: '',
        diligenceStage: 'INITIAL SCREEN',
        createdDate: getCreatedDate(getRandomDateBetween3DaysAnd4WeeksAgo()),
        lastUpdated: getRandomDateBetween3DaysAnd4WeeksAgo()
      },
      {
        id: '9',
        source: 'Inbound',
        title: 'CyberNova Systems',
        industry: '',
        location: '',
        contact: {
          name: 'Taylor Smith',
          initials: 'TC',
          avatarColor: getRandomAvatarColor('Taylor Smith')
        },
        metrics: [],
        stage: '',
        diligenceStage: 'INITIAL SCREEN',
        createdDate: getCreatedDate(getRandomDateBetween3DaysAnd4WeeksAgo()),
        lastUpdated: getRandomDateBetween3DaysAnd4WeeksAgo()
      }
    ]
  },
  {
    id: 'initial-screening',
    title: 'Initial Screening',
    totalAmount: 6500,
    deals: [
      {
        id: '3',
        title: 'Nexus Innovations',
        industry: 'SaaS',
        amount: 2700000,
        location: 'New York, USA',
        contact: {
          name: 'Kathryn Murphy',
          initials: 'KM',
          avatarColor: getRandomAvatarColor('Kathryn Murphy')
        },
        metrics: [1, 2, 1, 0, 2, 1],
        stage: getRandomStage(),
        diligenceStage: 'INITIAL SCREEN',
        createdDate: getCreatedDate(getRandomDateBetween3DaysAnd4WeeksAgo()),
        lastUpdated: getRandomDateBetween3DaysAnd4WeeksAgo()
      },
      {
        id: '30',
        title: 'Telos Tech',
        industry: 'Software Development',
        amount: 3200000,
        location: 'Texas, USA',
        contact: {
          name: 'Sandra Murphy',
          initials: 'SM',
          avatarColor: getRandomAvatarColor('Sandra Murphy')
        },
        metrics: [1, 2, 1, 0, 2, 1],
        stage: getRandomStage(),
        diligenceStage: 'INITIAL SCREEN',
        createdDate: getCreatedDate(getRandomDateBetween3DaysAnd4WeeksAgo()),
        lastUpdated: getRandomDateBetween3DaysAnd4WeeksAgo()
      },
      {
        id: '38',
        title: 'Alpha Network',
        industry: 'SaaS',
        amount: 1800000,
        location: 'Massachusetts, USA',
        contact: {
          name: 'Brandon Smith',
          initials: 'BS',
          avatarColor: getRandomAvatarColor('Brandon Smith')
        },
        metrics: [1, 2, 1, 0, 2, 1],
        stage: getRandomStage(),
        diligenceStage: 'INITIAL SCREEN',
        createdDate: getCreatedDate(getRandomDateBetween3DaysAnd4WeeksAgo()),
        lastUpdated: getRandomDateBetween3DaysAnd4WeeksAgo()
      }
    ]
  },
  {
    id: 'fundamental-screening',
    title: 'Fundamental Screening',
    totalAmount: 15800,
    deals: [
      {
        id: '4',
        title: 'Stellar Dynamics',
        industry: 'Data Analytics',
        amount: 4200000,
        location: 'Washington, USA',
        contact: {
          name: 'Michael Brown',
          initials: 'MB',
          avatarColor: getRandomAvatarColor('Michael Brown')
        },
        metrics: [3, 1, 2, 0, 1, 2],
        stage: getRandomStage(),
        diligenceStage: 'FUNDAMENTAL',
        createdDate: getCreatedDate(getRandomDateBetween3DaysAnd4WeeksAgo()),
        lastUpdated: getRandomDateBetween3DaysAnd4WeeksAgo()
      },
      {
        id: '5',
        title: 'Fusion Labs',
        industry: 'Medical Technology',
        amount: 1200000,
        location: 'California, USA',
        contact: {
          name: 'Emily Davis',
          initials: 'ED',
          avatarColor: getRandomAvatarColor('Emily Davis')
        },
        metrics: [2, 2, 1, 1, 0, 1],
        stage: getRandomStage(),
        diligenceStage: 'FUNDAMENTAL',
        createdDate: getCreatedDate(getRandomDateBetween3DaysAnd4WeeksAgo()),
        lastUpdated: getRandomDateBetween3DaysAnd4WeeksAgo()
      },
      {
        id: 'recent4',
        title: 'QuantumFlow',
        industry: 'HealthTech',
        amount: 5200000,
        location: 'Seattle, USA',
        contact: {
          name: 'Emma Wilson',
          initials: 'EW',
          avatarColor: getRandomAvatarColor('Emma Wilson')
        },
        metrics: [3, 4, 2, 3, 2, 4],
        stage: getRandomStage(),
        diligenceStage: 'FUNDAMENTAL',
        createdDate: getCreatedDate(new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)),
        lastUpdated: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) // 3 days ago (4th most recent)
      }
    ]
  },
  {
    id: 'deep-dive',
    title: 'Deep Dive',
    totalAmount: 22000,
    deals: [
      {
        id: '6',
        title: 'Apex Ventures',
        industry: 'Software Development',
        amount: 3700000,
        location: 'Illinois, USA',
        contact: {
          name: 'Robert Wilson',
          initials: 'RW',
          avatarColor: getRandomAvatarColor('Robert Wilson')
        },
        metrics: [4, 2, 3, 1, 2, 2],
        stage: getRandomStage(),
        diligenceStage: 'DEEP DIVE',
        createdDate: getCreatedDate(getRandomDateBetween3DaysAnd4WeeksAgo()),
        lastUpdated: getRandomDateBetween3DaysAnd4WeeksAgo()
      },
      {
        id: 'recent3',
        title: 'Mezo',
        industry: 'Fintech',
        amount: 15000000,
        location: 'New York, USA',
        contact: {
          name: 'Alex Rodriguez',
          initials: 'AR',
          avatarColor: getRandomAvatarColor('Alex Rodriguez')
        },
        metrics: [5, 4, 3, 4, 5, 3],
        stage: getRandomStage(),
        diligenceStage: 'DEEP DIVE',
        createdDate: getCreatedDate(new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)),
        lastUpdated: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago (3rd most recent)
      }
    ]
  },
  {
    id: 'sign-to-close',
    title: 'Sign to Close',
    totalAmount: 31500,
    deals: [
      {
        id: '7',
        title: 'Catalyst Systems',
        industry: 'Software Development',
        amount: 5000000,
        location: 'Colorado, USA',
        contact: {
          name: 'Lisa Anderson',
          initials: 'LA',
          avatarColor: getRandomAvatarColor('Lisa Anderson')
        },
        metrics: [5, 3, 2, 2, 1, 3],
        stage: getRandomStage(),
        diligenceStage: 'TERM SHEET',
        createdDate: getCreatedDate(getRandomDateBetween3DaysAnd4WeeksAgo()),
        lastUpdated: getRandomDateBetween3DaysAnd4WeeksAgo()
      },
      {
        id: '8',
        title: 'Nova Technologies',
        industry: 'Software Development',
        amount: 900000,
        location: 'Florida, USA',
        contact: {
          name: 'David Taylor',
          initials: 'DT',
          avatarColor: getRandomAvatarColor('David Taylor')
        },
        metrics: [4, 2, 3, 1, 2, 2],
        stage: getRandomStage(),
        diligenceStage: 'TERM SHEET',
        createdDate: getCreatedDate(getRandomDateBetween3DaysAnd4WeeksAgo()),
        lastUpdated: getRandomDateBetween3DaysAnd4WeeksAgo()
      },
      {
        id: 'recent1',
        title: 'RouteIQ',
        industry: 'Logistics',
        amount: 2500000,
        location: 'Austin, USA',
        contact: {
          name: 'Sarah Johnson',
          initials: 'SJ',
          avatarColor: getRandomAvatarColor('Sarah Johnson')
        },
        metrics: [4, 3, 2, 3, 4, 2],
        stage: getRandomStage(),
        diligenceStage: 'TERM SHEET',
        createdDate: getCreatedDate(new Date()),
        lastUpdated: new Date() // Most recent (today)
      },
      {
        id: 'recent2',
        title: 'Glider',
        industry: 'AI/ML',
        amount: 1200000,
        location: 'California, USA',
        contact: {
          name: 'Michael Chen',
          initials: 'MC',
          avatarColor: getRandomAvatarColor('Michael Chen')
        },
        metrics: [3, 2, 1, 2, 3, 1],
        stage: getRandomStage(),
        diligenceStage: 'TERM SHEET',
        createdDate: getCreatedDate(new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)),
        lastUpdated: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) // 1 day ago (2nd most recent)
      }
    ]
  }
];

// Patch all deals in initialData to have the correct avatarColor
initialData.forEach(col => {
  col.deals.forEach(deal => {
    if (deal.contact && deal.contact.name) {
      deal.contact.avatarColor = getRandomAvatarColor(deal.contact.name);
    }
  });
});

export const calendarEvents: CalendarEvent[] = [
  {
    id: '1',
    title: 'Intro Call - FinSight AI',
    privacy: 'public',
    date: new Date('2025-03-30'),
    type: 'Founder Call',
    description: 'Introductory meeting with the founders of FinSight AI, a data platform for private equity research.',
    attendees: ['Lucas (Team)', 'Amy Zhou (Founder/External)'],
    startTime: '10:00',
    endTime: '11:00'
  },
  {
    id: '2',
    title: 'Close - Bytecraft Inc.',
    privacy: 'public',
    date: new Date('2025-03-31'),
    type: 'Deal Close',
    description: 'Deal close for Bytecraft Inc., a service enabled software company. Please review deal before sending to client.',
    attendees: ['Lucas (Team)', 'John Doe (Founder/External)'],
    startTime: '10:00',
    endTime: '11:00'
  },
  {
    id: '3',
    title: 'Diligence Review - MedTechX',
    privacy: 'private',
    date: new Date('2025-06-10'),
    type: 'Diligence Review',
    description: 'Review diligence materials for MedTechX with the investment team.',
    attendees: ['Drew (Team)', 'Sarah Lee (External)'],
    startTime: '14:00',
    endTime: '15:00'
  },
  {
    id: '4',
    title: 'IC Meeting - GreenFuture',
    privacy: 'public',
    date: new Date('2025-06-20'),
    type: 'IC Meeting',
    description: 'Investment Committee meeting to discuss GreenFuture opportunity.',
    attendees: ['Drew (Team)', 'IC Members'],
    startTime: '09:00',
    endTime: '10:00'
  },
  {
    id: '5',
    title: 'Founder Follow-up - Healthify',
    privacy: 'private',
    date: new Date('2025-06-29'),
    type: 'Founder Call',
    description: 'Follow-up call with Healthify founders to discuss next steps.',
    attendees: ['Drew (Team)', 'Healthify Founders'],
    startTime: '16:00',
    endTime: '16:30'
  },
];

export const mockConnectorReceived = [
  {
    id: '1',
    company: 'Bytecraft Inc.',
    industry: 'Service Enabled Software',
    location: 'San Francisco, CA',
    stage: 'Initial Screening',
    amount: 9500000,
    date: '2025-03-30',
    status: 'Pending',
    notes: 'Need to review the company profile and the investment thesis.',
    files: ['bytecraft-inc-profile.pdf', 'bytecraft-inc-investment-thesis.pdf'],
    contact: {
      name: 'John Doe',
      email: 'john.doe@example.com',
      vc: 'Organic Ventures',
    }
  },
  {
    id: '2',
    company: 'Quantum Leap Tech',
    industry: 'Software Development',
    location: 'Austin, TX',
    stage: 'Initial Screening',
    amount: 1000000,
    date: '2025-03-31',
    status: 'Pending',
    notes: 'Need to review the company profile and the investment thesis.',
    files: ['quantum-leap-tech-profile.pdf', 'quantum-leap-tech-investment-thesis.pdf'],
    contact: {
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      vc: 'Beta Ventures',
    }
  },
];

export const mockConnectorSent = [
  {
      id: '1',
      company: 'Atante',
      industry: 'Health and Wellness',
      location: 'San Francisco, CA',
      stage: 'HARD pass',
      amount: 580000,
      date: '2025-03-30',
      status: 'Pending',
      notes: 'Worst pitch I have ever seen. They are not even a company.',
      files: ['atante-profile.pdf', 'atante-investment-thesis.pdf'],
      contact: {
        name: 'Lucas Najera',
        email: 'lucas.najera@example.com',
        vc: 'Comets Ventures',
      }
    },
    {
      id: '2',
      company: 'Buckeye Appliances',
      industry: 'Home Appliances',
      location: 'Columbus, OH',
      stage: 'Archived',
      amount: 10000000,
      date: '2025-03-31',
      status: 'Pending',
      notes: 'Need to review the company profile and the investment thesis.',
      files: ['buckeye-appliances-profile.pdf', 'buckeye-appliances-investment-thesis.pdf'],
      contact: {
        name: 'Bridgette Smith',
        email: 'bridgette.smith@example.com',
        vc: 'Sola Capital',
      }
    },
    {
      id: '3',
      company: 'Computer Optics Design',
      industry: 'Software Development',
      location: 'San Francisco, CA',
      stage: 'Archived',
      amount: 1000000,
      date: '2025-04-01',
      status: 'Pending',
      notes: 'Need to review the company profile and the investment thesis.',
      files: ['computer-optics-design-profile.pdf', 'computer-optics-design-investment-thesis.pdf'],
      contact: {
        name: 'Bridgette Smith',
        email: 'bridgette.smith@example.com',
        vc: 'Sola Capital',
      }
    },
    {
      id: '4',
      company: 'Emory Trust Technologies',
      industry: 'Software Development',
      location: 'San Juan, PR',
      stage: 'Archived',
      amount: 10000000,
      date: '2025-03-31',
      status: 'Pending',
      notes: 'Need to review the company profile and the investment thesis.',
      files: ['emory-trust-technologies-profile.pdf', 'emory-trust-technologies-investment-thesis.pdf'],
      contact: {
        name: 'Bridgette Smith',
        email: 'bridgette.smith@example.com',
        vc: 'Sola Capital',
      }
    },
];
export interface ConnectorDeal {
  id: string;
  company: string;
  industry: string;
  location: string;
  stage: string;
  amount: number;
  date: string;
  status: string;
  notes: string;
  files: string[];
  contact: {
    name: string;
    email: string;
    vc: string;
  };
}

export interface DealMetrics {
  totalDeals: number;
  avgDealSize: number;
  totalInvestment: number;
  successRate: number;
}

export interface LoginMetrics {
  date: string;
  count: number;
}

export const dealMetrics: DealMetrics = {
  totalDeals: 156,
  avgDealSize: 8500000,
  totalInvestment: 450000000,
  successRate: 0.23
};

export const loginData: LoginMetrics[] = Array.from({ length: 12 }, (_, i) => ({
  date: new Date(2024, i, 1).toISOString().split('T')[0],
  count: Math.floor(Math.random() * 500 + 1000)
}));

export function getFunnelData() {
  return {
    labels: ['Inbound', 'Initial Screening', 'Fundamental Screening', 'Deep Dive', 'Sign to Close'],
    values: [[1000, 450, 200, 75, 25]],
  };
}

// Generate static contributions data once
const generateStaticContributionsData = () => {
  const values: Record<string, number> = {};
  const startDate = new Date('2024-01-01');
  const endDate = new Date();
  
  // Use a seed for consistent "random" values
  let seed = 12345;
  const seededRandom = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  
  // Generate data for each day from start date to end date
  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split('T')[0];
    
    // Skip weekends (0 = Sunday, 6 = Saturday)
    if (d.getDay() === 0 || d.getDay() === 6) {
      // Occasionally have some weekend work (20% chance)
      if (seededRandom() < 0.2) {
        values[dateStr] = Math.floor(seededRandom() * 3) + 1;
      }
      continue;
    }
    
    // Generate activity levels for weekdays
    const random = seededRandom();
    if (random < 0.1) {
      // 10% chance of no activity
      values[dateStr] = 0;
    } else if (random < 0.4) {
      // 30% chance of low activity
      values[dateStr] = Math.floor(seededRandom() * 2) + 1;
    } else if (random < 0.8) {
      // 40% chance of medium activity
      values[dateStr] = Math.floor(seededRandom() * 2) + 2;
    } else {
      // 20% chance of high activity
      values[dateStr] = Math.floor(seededRandom() * 2) + 4;
    }
  }

  return {
    values,
    until: endDate.toISOString().split('T')[0]
  };
};

// Generate the data once and store it
const staticContributionsData = generateStaticContributionsData();

export function getContributionsData() {
  return staticContributionsData;
}

export const messages = [
  {
    id: '1',
    content: 'Hello, how are you?',
    sender: 'user' as const,
    timestamp: '2025-03-30 10:00 AM'
  },
  {
    id: '2',
    content: 'I\'m doing well, thank you!',
    sender: 'bot' as const,
    timestamp: '2025-03-30 10:01 AM'
  },
  {
    id: '3',
    content: 'Can you try sending the files through the Files tab?',
    sender: 'user' as const,
    timestamp: '2025-03-30 10:02 AM'
  },
  {
    id: '4',
    content: 'Done! It should be called "Bytecraft Solutions" and the industry is "Service Enabled Software". Also, I forgot to mention that the company is based in San Francisco.',
    sender: 'bot' as const,
    timestamp: '2025-03-30 10:03 AM'
  }
];

export interface VentureCapitalFirm {
  id: string;
  name: string;
  description: string;
  stage: string;
  location: string;
  industry: string;
  inboundDeals: number;
  outboundDeals: number;
  dealStageDistribution: {
    initial: number;
    pitchSent: number;
    inDiscussion: number;
    dueDiligence: number;
  };
  contacts: {
    name: string;
    email: string;
    avatar: string;
  }[];
}

export const ventureCapitalFirms: VentureCapitalFirm[] = [
  {
    id: '1',
    name: 'Organic Ventures',
    description: 'Organic Ventures is a venture capital firm that invests in early-stage startups.',
    stage: 'Early-stage',
    location: 'San Francisco',
    industry: 'Technology',
    inboundDeals: 18,
    outboundDeals: 12,
    dealStageDistribution: {
      initial: 8,
      pitchSent: 6,
      inDiscussion: 3,
      dueDiligence: 2,
    },
    contacts: [
      {
        name: 'Robert Kim',
        email: 'robert.kim@menloventures.com',
        avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&fit=crop&q=80',
      },
      {
        name: 'David Chen',
        email: 'david.chen@organicventures.com',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&fit=crop&q=80',
      },
    ],
  },
  {
    id: '2',
    name: 'Example Ventures',
    description: 'Example Ventures is a venture capital firm focused on pet care and consumer products.',
    stage: 'Early-stage',
    location: 'San Francisco',
    industry: 'AI and ML',
    inboundDeals: 24,
    outboundDeals: 18,
    dealStageDistribution: {
      initial: 12,
      pitchSent: 9,
      inDiscussion: 6,
      dueDiligence: 3,
    },
    contacts: [
      {
        name: 'John Doe',
        email: 'john.doe@exampleventures.com',
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&fit=crop&q=80',
      },
      {
        name: 'Jane Smith',
        email: 'jane.smith@exampleventures.com',
        avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&fit=crop&q=80',
      },
    ],
  },
  {
    id: '3',
    name: 'Sola Capital',
    description: 'Sola Capital is a venture capital firm that invests in health and wellness.',
    stage: 'Growth-stage',
    location: 'New York',
    industry: 'Health and Wellness',
    inboundDeals: 15,
    outboundDeals: 10,
    dealStageDistribution: {
      initial: 7,
      pitchSent: 5,
      inDiscussion: 4,
      dueDiligence: 2,
    },
    contacts: [
      {
        name: 'Emily Rodriguez',
        email: 'emily.rodriguez@solacapital.com',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&fit=crop&q=80',
      },
      {
        name: 'Michael Johnson',
        email: 'michael.johnson@solacapital.com',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&fit=crop&q=80',
      },
    ],
  },
  {
    id: '4',
    name: 'The Solarium',
    description: 'The Solarium is a venture capital firm that invests in renewable energy.',
    stage: 'Series A/B',
    location: 'Austin',
    industry: 'Renewable Energy',
    inboundDeals: 22,
    outboundDeals: 16,
    dealStageDistribution: {
      initial: 10,
      pitchSent: 8,
      inDiscussion: 5,
      dueDiligence: 4,
    },
    contacts: [
      {
        name: 'Alex Thompson',
        email: 'alex.thompson@thesolarium.com',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&fit=crop&q=80',
      },
      {
        name: 'Maria Garcia',
        email: 'maria.garcia@thesolarium.com',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&fit=crop&q=80',
      },
    ],
  },
  {
    id: '5',
    name: 'Pheral Capital',
    description: 'Pheral Capital is a venture capital firm that invests in food and beverage.',
    stage: 'Seed/Series A',
    location: 'Portland',
    industry: 'Food and Beverage',
    inboundDeals: 19,
    outboundDeals: 14,
    dealStageDistribution: {
      initial: 9,
      pitchSent: 7,
      inDiscussion: 4,
      dueDiligence: 3,
    },
    contacts: [
      {
        name: 'Chris Williams',
        email: 'chris.williams@pheralcapital.com',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&fit=crop&q=80',
      },
      {
        name: 'Lisa Zhang',
        email: 'lisa.zhang@pheralcapital.com',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&fit=crop&q=80',
      },
    ],
  },
  {
    id: '6',
    name: 'Menlo Ventures',
    description: 'Menlo Ventures is a venture capital firm that invests in early-stage startups.',
    stage: 'Early-stage',
    location: 'Menlo Park',
    industry: 'Technology',
    inboundDeals: 31,
    outboundDeals: 25,
    dealStageDistribution: {
      initial: 15,
      pitchSent: 12,
      inDiscussion: 8,
      dueDiligence: 5,
    },
    contacts: [
      {
        name: 'Robert Kim',
        email: 'robert.kim@menloventures.com',
        avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&fit=crop&q=80',
      },
      {
        name: 'Jessica Lee',
        email: 'jessica.lee@menloventures.com',
        avatar: 'https://images.unsplash.com/photo-1502685104226-ee32379fefbe?w=400&fit=crop&q=80',
      },
    ],
  },
];

export const myDealsData: Column[] = [
  {
    id: 'my-deals',
    title: 'Initial Screening',
    totalAmount: 0,
    deals: [
        {
    id: 'm1',
    source: 'Inbound',
    title: 'Acme Robotics',
    industry: 'Robotics',
    amount: 2500000,
    location: 'San Francisco, CA',
    contact: {
      name: 'Drew Hockstein',
      initials: 'DH',
      avatarColor: 'bg-blue-500',
    },
    metrics: [1, 2, 3, 4, 5, 6],
    stage: 'Initial Screening',
    diligenceStage: 'INITIAL SCREEN',
    createdDate: getCreatedDate(getRandomDateBetween3DaysAnd4WeeksAgo()),
    lastUpdated: getRandomDateBetween3DaysAnd4WeeksAgo()
  },
  {
    id: 'm2',
    source: 'Referral',
    title: 'BioGenix',
    industry: 'Biotech',
    amount: 1800000,
    location: 'Boston, MA',
    contact: {
      name: 'Drew Hockstein',
      initials: 'DH',
      avatarColor: 'bg-blue-500',
    },
    metrics: [2, 1, 2, 3, 1, 2],
    stage: 'Deep Dive',
    diligenceStage: 'DEEP DIVE',
    createdDate: getCreatedDate(getRandomDateBetween3DaysAnd4WeeksAgo()),
    lastUpdated: getRandomDateBetween3DaysAnd4WeeksAgo()
  },
  {
    id: 'm3',
    source: 'Inbound',
    title: 'FinSight',
    industry: 'Fintech',
    amount: 1200000,
    location: 'New York, NY',
    contact: {
      name: 'Drew Hockstein',
      initials: 'DH',
      avatarColor: 'bg-blue-500',
    },
    metrics: [1, 1, 1, 1, 1, 1],
    stage: 'Sign to Close',
    diligenceStage: 'TERM SHEET',
    createdDate: getCreatedDate(getRandomDateBetween3DaysAnd4WeeksAgo()),
    lastUpdated: getRandomDateBetween3DaysAnd4WeeksAgo()
  },
    ],
  },
];

// Patch myDealsData as well
myDealsData.forEach(col => {
  col.deals.forEach(deal => {
    if (deal.contact && deal.contact.name) {
      deal.contact.avatarColor = getRandomAvatarColor(deal.contact.name);
    }
  });
});

export const industryChartData = [
  { stage: "Inbound", Fintech: 4, Healthtech: 5, AI: 6, Climate: 3 },
  { stage: "Initial Screening", Fintech: 3, Healthtech: 2, AI: 4, Climate: 2 },
  { stage: "Fundamental Screening", Fintech: 2, Healthtech: 1, AI: 3, Climate: 2 },
  { stage: "Deep Dive", Fintech: 1, Healthtech: 1, AI: 1, Climate: 1 },
  { stage: "Sign to Close", Fintech: 1, Healthtech: 1, AI: 1, Climate: 0 },
];

export const industryColors: Record<string, string> = {
  Fintech: "#15803d",      // green-700
  Healthtech: "#22c55e",   // green-500  
  AI: "#4ade80",           // green-400
  Climate: "#86efac"       // green-300
};

export const mekkoChartData = [
  { stage: "Sourcing", Fintech: 4, Healthtech: 5, AI: 6, Climate: 3 },
  { stage: "Diligence", Fintech: 3, Healthtech: 2, AI: 4, Climate: 2 },
  { stage: "IC", Fintech: 2, Healthtech: 1, AI: 3, Climate: 2 }
];

export const recentDeals: RecentDeal[] = [
  { id: '1', name: 'RouteIQ', amount: '$2.5M', stage: 'Raised', sector: 'Logistics' },
  { id: '2', name: 'Glider', amount: '$1.2M', stage: 'Seed Round', sector: 'AI/ML' },
  { id: '3', name: 'Mezo', amount: 'Series A', stage: 'In Diligence', sector: 'Fintech' },
];

// Complete deal objects for recently updated deals
export const recentlyUpdatedDeals: Deal[] = [
  {
    id: 'recent1',
    title: 'RouteIQ',
    industry: 'Logistics',
    amount: 2500000,
    location: 'Austin, TX',
    contact: {
      name: 'Sarah Johnson',
      initials: 'SJ',
      avatarColor: 'bg-blue-500'
    },
    metrics: [4, 3, 2, 3, 4, 2],
    stage: 'DILIGENCE', // Closed deal - completed diligence
    diligenceStage: 'DILIGENCE',
    lastUpdated: new Date() // Most recent (today)
  },
  {
    id: 'recent2',
    title: 'Glider',
    industry: 'AI/ML',
    amount: 1200000,
    location: 'San Francisco, CA',
    contact: {
      name: 'Michael Chen',
      initials: 'MC',
      avatarColor: 'bg-green-500'
    },
    metrics: [3, 2, 1, 2, 3, 1],
    stage: 'Seed', // Seed round - at term sheet stage
    diligenceStage: 'TERM SHEET',
    lastUpdated: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) // 1 day ago (2nd most recent)
  },
  {
    id: 'recent3',
    title: 'Mezo',
    industry: 'Fintech',
    amount: 15000000,
    location: 'New York, NY',
    contact: {
      name: 'Alex Rodriguez',
      initials: 'AR',
      avatarColor: 'bg-purple-500'
    },
    metrics: [5, 4, 3, 4, 5, 3],
    stage: 'DEEP DIVE', // Series A in diligence - at deep dive stage
    diligenceStage: 'DEEP DIVE',
    lastUpdated: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago (3rd most recent)
  },
  {
    id: 'recent4',
    title: 'QuantumFlow',
    industry: 'HealthTech',
    amount: 5200000,
    location: 'Seattle, WA',
    contact: {
      name: 'Emma Wilson',
      initials: 'EW',
      avatarColor: 'bg-indigo-500'
    },
    metrics: [3, 4, 2, 3, 2, 4],
    stage: 'FUNDAMENTAL SCREENING', // In fundamental screening stage
    diligenceStage: 'FUNDAMENTAL',
    lastUpdated: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) // 3 days ago (4th most recent)
  }
];

// Patch recentlyUpdatedDeals as well
recentlyUpdatedDeals.forEach(deal => {
  if (deal.contact && deal.contact.name) {
    deal.contact.avatarColor = getRandomAvatarColor(deal.contact.name);
  }
});

export const pipelineStageData = [
  { stage: "Sourcing", value: 18, dropoff: null },
  { stage: "Diligence", value: 7, dropoff: 61 },
  { stage: "IC", value: 4, dropoff: 43 },
  { stage: "Term Sheet", value: 2, dropoff: 50 },
];

export const summaryMetrics = [
  { icon: Clock, label: "Inbound Deals", value: "12" },
  { icon: FileText, label: "Files Uploaded", value: "94" },
  { icon: TimerReset, label: "Diligence Hours", value: "148h" },
  { icon: Archive, label: "Archived Deals (12 mo)", value: "64" },
  { icon: CalendarDays, label: "Founder Meetings", value: "27" },
  { icon: UserCheck, label: "LP Meetings", value: "14" },
];

// Archived Deals for Smart Automation Monitoring
export const archivedDealsForMonitoring: Deal[] = [
  {
    id: 'archive-monitor-1',
    source: 'Inbound',
    title: 'TechFlow Dynamics',
    industry: 'Software Development',
    amount: 3500000,
    location: 'Denver, CO',
    contact: {
      name: 'Jennifer Adams',
      initials: 'JA',
      avatarColor: getRandomAvatarColor('Jennifer Adams')
    },
    metrics: [2, 3, 1, 2, 1, 3],
    stage: 'Series A',
    diligenceStage: 'FUNDAMENTAL',
    createdDate: getCreatedDate(new Date(Date.now() - 15 * 24 * 60 * 60 * 1000)),
    lastUpdated: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000) // 15 days ago
  },
  {
    id: 'archive-monitor-2',
    source: 'Referral',
    title: 'DataStream Solutions',
    industry: 'Data Analytics',
    amount: 2800000,
    location: 'Portland, OR',
    contact: {
      name: 'Marcus Thompson',
      initials: 'MT',
      avatarColor: getRandomAvatarColor('Marcus Thompson')
    },
    metrics: [1, 2, 2, 1, 3, 2],
    stage: 'Seed',
    diligenceStage: 'INITIAL SCREEN',
    createdDate: getCreatedDate(new Date(Date.now() - 22 * 24 * 60 * 60 * 1000)),
    lastUpdated: new Date(Date.now() - 22 * 24 * 60 * 60 * 1000) // 22 days ago
  },
  {
    id: 'archive-monitor-3',
    source: 'Inbound',
    title: 'CloudVault Technologies',
    industry: 'SaaS',
    amount: 1900000,
    location: 'Salt Lake City, UT',
    contact: {
      name: 'Rachel Martinez',
      initials: 'RM',
      avatarColor: getRandomAvatarColor('Rachel Martinez')
    },
    metrics: [3, 1, 2, 1, 2, 1],
    stage: 'Seed',
    diligenceStage: 'INITIAL SCREEN',
    createdDate: getCreatedDate(new Date(Date.now() - 18 * 24 * 60 * 60 * 1000)),
    lastUpdated: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000) // 18 days ago
  },
  {
    id: 'archive-monitor-4',
    source: 'VC Network',
    title: 'NextGen Robotics',
    industry: 'Robotics',
    amount: 4200000,
    location: 'Phoenix, AZ',
    contact: {
      name: 'Kevin Wright',
      initials: 'KW',
      avatarColor: getRandomAvatarColor('Kevin Wright')
    },
    metrics: [2, 2, 3, 2, 1, 2],
    stage: 'Series A',
    diligenceStage: 'DEEP DIVE',
    createdDate: getCreatedDate(new Date(Date.now() - 12 * 24 * 60 * 60 * 1000)),
    lastUpdated: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000) // 12 days ago
  },
  {
    id: 'archive-monitor-5',
    source: 'Inbound',
    title: 'BioLink Therapeutics',
    industry: 'Biotech',
    amount: 6700000,
    location: 'San Diego, CA',
    contact: {
      name: 'Amanda Foster',
      initials: 'AF',
      avatarColor: getRandomAvatarColor('Amanda Foster')
    },
    metrics: [4, 3, 2, 3, 2, 4],
    stage: 'Series B+',
    diligenceStage: 'TERM SHEET',
    createdDate: getCreatedDate(new Date(Date.now() - 8 * 24 * 60 * 60 * 1000)),
    lastUpdated: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000) // 8 days ago
  }
];

// Helper function to generate created date between 1-5 years ago
function getOldCreatedDate(): Date {
  const now = new Date();
  const minYearsAgo = 1;
  const maxYearsAgo = 5;
  const randomYears = minYearsAgo + Math.random() * (maxYearsAgo - minYearsAgo);
  return new Date(now.getTime() - randomYears * 365 * 24 * 60 * 60 * 1000);
}

// Archived Deals for Cleanup Processing
export const archivedDealsForCleanup: Deal[] = [
  {
    id: 'archive-cleanup-1',
    source: 'Inbound',
    title: 'Legacy Systems Corp',
    industry: 'Enterprise Software',
    amount: 950000,
    location: 'Detroit, MI',
    contact: {
      name: 'Thomas Anderson',
      initials: 'TA',
      avatarColor: getRandomAvatarColor('Thomas Anderson')
    },
    metrics: [1, 1, 1, 1, 1, 1],
    stage: 'Pre-seed',
    createdDate: getOldCreatedDate(),
    lastUpdated: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000) // 6 months ago
  },
  {
    id: 'archive-cleanup-2',
    source: 'Cold Outreach',
    title: 'RetroTech Industries',
    industry: 'Hardware',
    amount: 1200000,
    location: 'Cleveland, OH',
    contact: {
      name: 'Patricia Williams',
      initials: 'PW',
      avatarColor: getRandomAvatarColor('Patricia Williams')
    },
    metrics: [1, 2, 1, 1, 1, 2],
    stage: 'Seed',
    createdDate: getOldCreatedDate(),
    lastUpdated: new Date(Date.now() - 210 * 24 * 60 * 60 * 1000) // 7 months ago
  },
  {
    id: 'archive-cleanup-3',
    source: 'Referral',
    title: 'OldSchool Manufacturing',
    industry: 'Manufacturing',
    amount: 780000,
    location: 'Milwaukee, WI',
    contact: {
      name: 'Robert Johnson',
      initials: 'RJ',
      avatarColor: getRandomAvatarColor('Robert Johnson')
    },
    metrics: [1, 1, 2, 1, 1, 1],
    stage: 'Pre-seed',
    createdDate: getOldCreatedDate(),
    lastUpdated: new Date(Date.now() - 240 * 24 * 60 * 60 * 1000) // 8 months ago
  },
  {
    id: 'archive-cleanup-4',
    source: 'Inbound',
    title: 'Vintage Software Solutions',
    industry: 'Software Development',
    amount: 1450000,
    location: 'Pittsburgh, PA',
    contact: {
      name: 'Nancy Davis',
      initials: 'ND',
      avatarColor: getRandomAvatarColor('Nancy Davis')
    },
    metrics: [2, 1, 1, 1, 2, 1],
    stage: 'Seed',
    createdDate: getOldCreatedDate(),
    lastUpdated: new Date(Date.now() - 195 * 24 * 60 * 60 * 1000) // 6.5 months ago
  },
  {
    id: 'archive-cleanup-5',
    source: 'Event',
    title: 'ClassicTech Enterprises',
    industry: 'Technology',
    amount: 680000,
    location: 'Buffalo, NY',
    contact: {
      name: 'Daniel Miller',
      initials: 'DM',
      avatarColor: getRandomAvatarColor('Daniel Miller')
    },
    metrics: [1, 1, 1, 2, 1, 1],
    stage: 'Pre-seed',
    createdDate: getOldCreatedDate(),
    lastUpdated: new Date(Date.now() - 270 * 24 * 60 * 60 * 1000) // 9 months ago
  },
  {
    id: 'archive-cleanup-6',
    source: 'Inbound',
    title: 'Antiquated Analytics',
    industry: 'Data Analytics',
    amount: 1100000,
    location: 'Rochester, NY',
    contact: {
      name: 'Linda Wilson',
      initials: 'LW',
      avatarColor: getRandomAvatarColor('Linda Wilson')
    },
    metrics: [1, 2, 1, 1, 1, 1],
    stage: 'Seed',
    createdDate: getOldCreatedDate(),
    lastUpdated: new Date(Date.now() - 225 * 24 * 60 * 60 * 1000) // 7.5 months ago
  }
];

// Patch archived deals to have correct avatar colors
archivedDealsForMonitoring.forEach(deal => {
  if (deal.contact && deal.contact.name) {
    deal.contact.avatarColor = getRandomAvatarColor(deal.contact.name);
  }
});

archivedDealsForCleanup.forEach(deal => {
  if (deal.contact && deal.contact.name) {
    deal.contact.avatarColor = getRandomAvatarColor(deal.contact.name);
  }
});

// Individual columns for separate views
export const archivedMonitoringColumns: Column[] = [
  {
    id: 'monitor-automation',
    title: 'Monitor for Smart Automation',
    totalAmount: archivedDealsForMonitoring.reduce((sum, deal) => sum + (deal.amount || 0), 0),
    deals: archivedDealsForMonitoring
  }
];

export const archivedCleanupColumns: Column[] = [
  {
    id: 'closed-cleanup',
    title: 'Closed for Cleanup',
    totalAmount: archivedDealsForCleanup.reduce((sum, deal) => sum + (deal.amount || 0), 0),
    deals: archivedDealsForCleanup
  }
];

// Combined archived deals columns for table display (legacy)
export const archivedDealsColumns: Column[] = [
  {
    id: 'monitor-automation',
    title: 'Monitor for Smart Automation',
    totalAmount: archivedDealsForMonitoring.reduce((sum, deal) => sum + (deal.amount || 0), 0),
    deals: archivedDealsForMonitoring
  },
  {
    id: 'closed-cleanup',
    title: 'Closed for Cleanup',
    totalAmount: archivedDealsForCleanup.reduce((sum, deal) => sum + (deal.amount || 0), 0),
    deals: archivedDealsForCleanup
  }
];

// Tag Management Data
import type { TagConfig, TagCategory, CustomFieldDefinition, PipelineStage } from './types';

const defaultTagCategories: TagCategory[] = [
  {
    id: 'sectors',
    name: 'Sectors',
    description: 'Industry sectors and verticals',
    color: 'bg-blue-500',
    tags: [
      { id: 'fintech', name: 'Fintech', categoryId: 'sectors', color: 'bg-green-500', createdAt: new Date() },
      { id: 'biotech', name: 'Biotech', categoryId: 'sectors', color: 'bg-purple-500', createdAt: new Date() },
      { id: 'saas', name: 'SaaS', categoryId: 'sectors', color: 'bg-blue-500', createdAt: new Date() },
      { id: 'robotics', name: 'Robotics', categoryId: 'sectors', color: 'bg-orange-500', createdAt: new Date() },
      { id: 'medtech', name: 'MedTech', categoryId: 'sectors', color: 'bg-red-500', createdAt: new Date() },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'use-cases',
    name: 'Use Cases',
    description: 'Primary use cases and applications',
    color: 'bg-green-500',
    tags: [
      { id: 'b2b', name: 'B2B', categoryId: 'use-cases', color: 'bg-indigo-500', createdAt: new Date() },
      { id: 'b2c', name: 'B2C', categoryId: 'use-cases', color: 'bg-pink-500', createdAt: new Date() },
      { id: 'enterprise', name: 'Enterprise', categoryId: 'use-cases', color: 'bg-gray-600', createdAt: new Date() },
      { id: 'consumer', name: 'Consumer', categoryId: 'use-cases', color: 'bg-yellow-500', createdAt: new Date() },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'founder-traits',
    name: 'Founder Traits',
    description: 'Founder characteristics and backgrounds',
    color: 'bg-purple-500',
    tags: [
      { id: 'repeat-founder', name: 'Repeat Founder', categoryId: 'founder-traits', color: 'bg-emerald-500', createdAt: new Date() },
      { id: 'technical-founder', name: 'Technical Founder', categoryId: 'founder-traits', color: 'bg-cyan-500', createdAt: new Date() },
      { id: 'domain-expert', name: 'Domain Expert', categoryId: 'founder-traits', color: 'bg-teal-500', createdAt: new Date() },
      { id: 'proven-track-record', name: 'Proven Track Record', categoryId: 'founder-traits', color: 'bg-violet-500', createdAt: new Date() },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const defaultCustomFields: CustomFieldDefinition[] = [
  {
    id: 'revenue-multiple',
    name: 'Revenue Multiple',
    type: 'number',
    description: 'Current revenue multiple for valuation',
    required: false,
    validation: { min: 0 },
    placeholder: 'e.g., 10.5',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'customer-count',
    name: 'Customer Count',
    type: 'number',
    description: 'Total number of customers',
    required: false,
    validation: { min: 0 },
    placeholder: 'e.g., 1500',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'funding-use',
    name: 'Funding Use',
    type: 'dropdown',
    description: 'Primary use of funding',
    required: false,
    options: ['Product Development', 'Team Expansion', 'Market Expansion', 'Sales & Marketing', 'Working Capital', 'Other'],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'competitive-moat',
    name: 'Competitive Moat',
    type: 'textarea',
    description: 'Description of competitive advantages',
    required: false,
    placeholder: 'Describe key differentiators and barriers to entry...',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'traction-verified',
    name: 'Traction Verified',
    type: 'checkbox',
    description: 'Has traction been independently verified?',
    required: false,
    defaultValue: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'target-close-date',
    name: 'Target Close Date',
    type: 'date',
    description: 'Expected deal closing date',
    required: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const defaultPipelineStages: PipelineStage[] = [
  {
    id: 'inbound',
    name: 'Inbound',
    description: 'Initial inbound deals and opportunities',
    color: 'bg-gray-500',
    order: 1,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'initial-screening',
    name: 'Initial Screening',
    description: 'First round of deal screening and evaluation',
    color: 'bg-blue-500',
    order: 2,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'fundamental-screening',
    name: 'Fundamental Screening',
    description: 'Fundamental analysis and screening of deals',
    color: 'bg-yellow-500',
    order: 3,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'deep-dive',
    name: 'Deep Dive',
    description: 'Deep dive analysis and due diligence',
    color: 'bg-orange-500',
    order: 4,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'sign-to-close',
    name: 'Sign to Close',
    description: 'Final steps to close the deal',
    color: 'bg-green-500',
    order: 5,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export const defaultTagConfig: TagConfig = {
  tagCategories: defaultTagCategories,
  customFields: defaultCustomFields,
  pipelineStages: defaultPipelineStages,
  industryOptions: ['Fintech', 'Biotech', 'Robotics', 'SaaS', 'MedTech', 'CleanTech', 'EdTech', 'Other'],
  fundingStages: ['Pre-seed', 'Seed', 'Series A', 'Series B', 'Series C+', 'Growth', 'Late Stage'],
};

// User Management Mock Data
import type { Permission, Role, User, ActivityLog, Integration, IntegrationConnection, CustomPlugin, DealCardTemplate, AvailableTile } from './types';

export const defaultPermissions: Permission[] = [
  // Deals
  { id: 'deals:view', name: 'View Deals', description: 'View deal cards and basic information', category: 'deals' },
  { id: 'deals:create', name: 'Create Deals', description: 'Create new deal cards', category: 'deals' },
  { id: 'deals:edit', name: 'Edit Deals', description: 'Edit deal information and move between stages', category: 'deals' },
  { id: 'deals:delete', name: 'Delete Deals', description: 'Delete deal cards', category: 'deals' },
  { id: 'deals:assign', name: 'Assign Deals', description: 'Assign deals to team members', category: 'deals' },
  
  // Financials
  { id: 'financials:view', name: 'View Financials', description: 'View financial data and metrics', category: 'financials' },
  { id: 'financials:edit', name: 'Edit Financials', description: 'Edit financial information', category: 'financials' },
  { id: 'financials:sensitive', name: 'View Sensitive Data', description: 'Access sensitive financial information', category: 'financials' },
  
  // Users
  { id: 'users:view', name: 'View Users', description: 'View user list and basic information', category: 'users' },
  { id: 'users:invite', name: 'Invite Users', description: 'Invite new users to the organization', category: 'users' },
  { id: 'users:manage', name: 'Manage Users', description: 'Edit user roles and permissions', category: 'users' },
  { id: 'users:remove', name: 'Remove Users', description: 'Remove users from the organization', category: 'users' },
  
  // Settings
  { id: 'settings:view', name: 'View Settings', description: 'Access organization settings', category: 'settings' },
  { id: 'settings:edit', name: 'Edit Settings', description: 'Modify organization settings and configurations', category: 'settings' },
  { id: 'settings:tags', name: 'Manage Tags', description: 'Edit custom tags, fields, and pipeline stages', category: 'settings' },
  
  // Export
  { id: 'export:basic', name: 'Basic Export', description: 'Export basic deal information', category: 'export' },
  { id: 'export:advanced', name: 'Advanced Export', description: 'Export detailed data with financial information', category: 'export' },
  
  // Analytics
  { id: 'analytics:view', name: 'View Analytics', description: 'Access dashboard analytics and reports', category: 'analytics' },
  { id: 'analytics:advanced', name: 'Advanced Analytics', description: 'Access detailed analytics and custom reports', category: 'analytics' },
];

export const defaultRoles: Role[] = [
  {
    id: 'admin',
    name: 'Admin',
    description: 'Full access to all features and settings',
    permissions: defaultPermissions.map(p => p.id),
    color: 'bg-red-500',
    isSystem: true,
    createdAt: new Date('2023-01-01'),
    updatedAt: new Date('2023-01-01'),
  },
  {
    id: 'analyst',
    name: 'Analyst',
    description: 'Can view and manage deals, limited financial access',
    permissions: [
      'deals:view', 'deals:create', 'deals:edit', 'deals:assign',
      'financials:view', 'analytics:view', 'export:basic',
      'settings:view'
    ],
    color: 'bg-blue-500',
    isSystem: true,
    createdAt: new Date('2023-01-01'),
    updatedAt: new Date('2023-01-01'),
  },
  {
    id: 'observer',
    name: 'Observer',
    description: 'Read-only access to deals and basic analytics',
    permissions: [
      'deals:view', 'analytics:view', 'export:basic'
    ],
    color: 'bg-green-500',
    isSystem: true,
    createdAt: new Date('2023-01-01'),
    updatedAt: new Date('2023-01-01'),
  },
  {
    id: 'external-reviewer',
    name: 'External Reviewer',
    description: 'Limited access for external advisors and reviewers',
    permissions: [
      'deals:view', 'analytics:view'
    ],
    color: 'bg-purple-500',
    isSystem: true,
    createdAt: new Date('2023-01-01'),
    updatedAt: new Date('2023-01-01'),
  },
];

export const mockUsers: User[] = [
  {
    id: 'user-1',
    email: 'sarah.chen@company.com',
    name: 'Sarah Chen',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    roleId: 'admin',
    status: 'active',
    lastLogin: new Date('2024-01-15T10:30:00Z'),
    invitedAt: new Date('2023-01-01T00:00:00Z'),
    invitedBy: 'system',
    department: 'Investment Team',
    title: 'Managing Partner',
  },
  {
    id: 'user-2',
    email: 'michael.rodriguez@company.com',
    name: 'Michael Rodriguez',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Michael',
    roleId: 'analyst',
    status: 'active',
    lastLogin: new Date('2024-01-15T09:45:00Z'),
    invitedAt: new Date('2023-02-15T00:00:00Z'),
    invitedBy: 'user-1',
    department: 'Investment Team',
    title: 'Senior Analyst',
  },
  {
    id: 'user-3',
    email: 'emma.thompson@company.com',
    name: 'Emma Thompson',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emma',
    roleId: 'analyst',
    status: 'active',
    lastLogin: new Date('2024-01-14T16:20:00Z'),
    invitedAt: new Date('2023-03-01T00:00:00Z'),
    invitedBy: 'user-1',
    department: 'Investment Team',
    title: 'Investment Analyst',
  },
  {
    id: 'user-4',
    email: 'james.wilson@company.com',
    name: 'James Wilson',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=James',
    roleId: 'observer',
    status: 'inactive',
    lastLogin: new Date('2024-01-10T14:15:00Z'),
    invitedAt: new Date('2023-04-01T00:00:00Z'),
    invitedBy: 'user-1',
    department: 'Operations',
    title: 'Operations Manager',
  },
  {
    id: 'user-5',
    email: 'advisor@external.com',
    name: 'Dr. Lisa Park',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Lisa',
    roleId: 'external-reviewer',
    status: 'active',
    lastLogin: new Date('2024-01-12T11:00:00Z'),
    invitedAt: new Date('2023-05-15T00:00:00Z'),
    invitedBy: 'user-1',
    title: 'External Advisor',
  },
  {
    id: 'user-6',
    email: 'alex.kim@company.com',
    name: 'Alex Kim',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
    roleId: 'analyst',
    status: 'pending',
    invitedAt: new Date('2024-01-10T00:00:00Z'),
    invitedBy: 'user-1',
    department: 'Investment Team',
    title: 'Junior Analyst',
  },
];

export const mockActivityLogs: ActivityLog[] = [
  {
    id: 'log-1',
    userId: 'user-2',
    action: 'Created Deal',
    resource: 'Quantum Leap Tech',
    details: 'Created new deal in Inbound stage',
    timestamp: new Date('2024-01-15T10:30:00Z'),
    ipAddress: '192.168.1.100',
  },
  {
    id: 'log-2',
    userId: 'user-3',
    action: 'Moved Deal',
    resource: 'CyberNova Systems',
    details: 'Moved from Initial Screening to Fundamental Screening',
    timestamp: new Date('2024-01-15T09:45:00Z'),
    ipAddress: '192.168.1.101',
  },
  {
    id: 'log-3',
    userId: 'user-1',
    action: 'Invited User',
    resource: 'alex.kim@company.com',
    details: 'Invited new user with Analyst role',
    timestamp: new Date('2024-01-10T16:20:00Z'),
    ipAddress: '192.168.1.102',
  },
  {
    id: 'log-4',
    userId: 'user-2',
    action: 'Exported Data',
    resource: 'Deal Pipeline Report',
    details: 'Exported pipeline data for Q1 2024',
    timestamp: new Date('2024-01-14T14:15:00Z'),
    ipAddress: '192.168.1.100',
  },
  {
    id: 'log-5',
    userId: 'user-3',
    action: 'Updated Settings',
    resource: 'Tag Configuration',
    details: 'Added new sector tag: CleanTech',
    timestamp: new Date('2024-01-12T11:00:00Z'),
    ipAddress: '192.168.1.101',
  },
  {
    id: 'log-6',
    userId: 'user-1',
    action: 'Role Changed',
    resource: 'james.wilson@company.com',
    details: 'Changed role from Analyst to Observer',
    timestamp: new Date('2024-01-08T13:30:00Z'),
    ipAddress: '192.168.1.102',
  },
  {
    id: 'log-7',
    userId: 'user-5',
    action: 'Viewed Deal',
    resource: 'FIXD',
    details: 'Accessed deal details and financial information',
    timestamp: new Date('2024-01-12T10:45:00Z'),
    ipAddress: '203.0.113.45',
  },
  {
    id: 'log-8',
    userId: 'user-2',
    action: 'Updated Deal',
    resource: 'Bytecraft Solutions',
    details: 'Updated funding amount to $1.7M',
    timestamp: new Date('2024-01-11T15:20:00Z'),
    ipAddress: '192.168.1.100',
  },
];

// Integration/Plugin Management Mock Data
export const availableIntegrations: Integration[] = [
  // Communication
  {
    id: 'slack',
    name: 'Slack',
    description: 'Get real-time notifications and updates directly in your Slack workspace',
    category: 'communication',
    provider: 'Slack Technologies',
    logo: 'https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/slack.svg',
    website: 'https://slack.com',
    isConnected: true,
    isEnabled: true,
    requiredPermissions: ['channels:read', 'chat:write', 'users:read'],
    supportedFeatures: ['Deal notifications', 'Pipeline updates', 'Team mentions'],
    setupComplexity: 'easy',
    pricing: 'freemium',
    lastConnected: new Date('2024-01-15T10:30:00Z'),
    connectionStatus: 'connected',
  },
  {
    id: 'microsoft-teams',
    name: 'Microsoft Teams',
    description: 'Integrate with Microsoft Teams for seamless collaboration',
    category: 'communication',
    provider: 'Microsoft',
    logo: 'https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/microsoftteams.svg',
    website: 'https://teams.microsoft.com',
    isConnected: false,
    isEnabled: false,
    requiredPermissions: ['chat:write', 'team:read', 'channel:write'],
    supportedFeatures: ['Deal notifications', 'Meeting scheduling', 'File sharing'],
    setupComplexity: 'medium',
    pricing: 'paid',
    connectionStatus: 'disconnected',
  },

  // Productivity
  {
    id: 'notion',
    name: 'Notion',
    description: 'Sync deal information and create documentation in your Notion workspace',
    category: 'productivity',
    provider: 'Notion Labs',
    logo: 'https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/notion.svg',
    website: 'https://notion.so',
    isConnected: true,
    isEnabled: true,
    requiredPermissions: ['read:content', 'write:content', 'read:database'],
    supportedFeatures: ['Deal sync', 'Document creation', 'Database integration'],
    setupComplexity: 'medium',
    pricing: 'freemium',
    lastConnected: new Date('2024-01-14T09:15:00Z'),
    connectionStatus: 'connected',
  },
  {
    id: 'airtable',
    name: 'Airtable',
    description: 'Connect your deal pipeline with Airtable bases for advanced data management',
    category: 'productivity',
    provider: 'Airtable',
    logo: 'https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/airtable.svg',
    website: 'https://airtable.com',
    isConnected: false,
    isEnabled: false,
    requiredPermissions: ['data:read', 'data:write', 'schema:read'],
    supportedFeatures: ['Data sync', 'Custom views', 'Automation triggers'],
    setupComplexity: 'medium',
    pricing: 'freemium',
    connectionStatus: 'disconnected',
  },

  // Storage
  {
    id: 'google-drive',
    name: 'Google Drive',
    description: 'Store and access deal documents directly from Google Drive',
    category: 'storage',
    provider: 'Google',
    logo: 'https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/googledrive.svg',
    website: 'https://drive.google.com',
    isConnected: true,
    isEnabled: true,
    requiredPermissions: ['drive.readonly', 'drive.file'],
    supportedFeatures: ['File storage', 'Document preview', 'Version control'],
    setupComplexity: 'easy',
    pricing: 'freemium',
    lastConnected: new Date('2024-01-12T14:20:00Z'),
    connectionStatus: 'connected',
  },
  {
    id: 'dropbox',
    name: 'Dropbox',
    description: 'Seamlessly integrate with Dropbox for secure file storage and sharing',
    category: 'storage',
    provider: 'Dropbox',
    logo: 'https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/dropbox.svg',
    website: 'https://dropbox.com',
    isConnected: false,
    isEnabled: false,
    requiredPermissions: ['files.content.read', 'files.content.write'],
    supportedFeatures: ['File sync', 'Secure sharing', 'Team folders'],
    setupComplexity: 'easy',
    pricing: 'freemium',
    connectionStatus: 'disconnected',
  },
  {
    id: 'onedrive',
    name: 'OneDrive',
    description: 'Connect with Microsoft OneDrive for enterprise file management',
    category: 'storage',
    provider: 'Microsoft',
    logo: 'https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/microsoftonedrive.svg',
    website: 'https://onedrive.live.com',
    isConnected: false,
    isEnabled: false,
    requiredPermissions: ['files.read', 'files.readwrite'],
    supportedFeatures: ['File storage', 'Real-time collaboration', 'Office integration'],
    setupComplexity: 'medium',
    pricing: 'paid',
    connectionStatus: 'disconnected',
  },

  // Data Sources
  {
    id: 'pitchbook',
    name: 'PitchBook',
    description: 'Access comprehensive market data and company intelligence',
    category: 'data',
    provider: 'PitchBook Data',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/PitchBook_Logo.svg/200px-PitchBook_Logo.svg.png',
    website: 'https://pitchbook.com',
    isConnected: true,
    isEnabled: false,
    requiredPermissions: ['data.read', 'companies.read', 'deals.read'],
    supportedFeatures: ['Company lookup', 'Market data', 'Valuation insights'],
    setupComplexity: 'advanced',
    pricing: 'paid',
    lastConnected: new Date('2024-01-10T16:45:00Z'),
    connectionStatus: 'error',
  },
  {
    id: 'crunchbase',
    name: 'Crunchbase',
    description: 'Enrich deal data with comprehensive startup and investor information',
    category: 'data',
    provider: 'Crunchbase',
    logo: 'https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/crunchbase.svg',
    website: 'https://crunchbase.com',
    isConnected: false,
    isEnabled: false,
    requiredPermissions: ['odm_read', 'basic_access'],
    supportedFeatures: ['Company profiles', 'Funding history', 'People data'],
    setupComplexity: 'medium',
    pricing: 'paid',
    connectionStatus: 'disconnected',
  },
  {
    id: 'clearbit',
    name: 'Clearbit',
    description: 'Automatically enrich contact and company data',
    category: 'data',
    provider: 'Clearbit',
    logo: 'https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/clearbit.svg',
    website: 'https://clearbit.com',
    isConnected: false,
    isEnabled: false,
    requiredPermissions: ['enrichment.read', 'person.read', 'company.read'],
    supportedFeatures: ['Contact enrichment', 'Company data', 'Lead scoring'],
    setupComplexity: 'easy',
    pricing: 'paid',
    connectionStatus: 'disconnected',
  },

  // Analytics & Reporting
  {
    id: 'google-analytics',
    name: 'Google Analytics',
    description: 'Track user engagement and conversion metrics',
    category: 'data',
    provider: 'Google',
    logo: 'https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/googleanalytics.svg',
    website: 'https://analytics.google.com',
    isConnected: false,
    isEnabled: false,
    requiredPermissions: ['analytics.readonly'],
    supportedFeatures: ['Usage tracking', 'Conversion analysis', 'Custom reports'],
    setupComplexity: 'medium',
    pricing: 'free',
    connectionStatus: 'disconnected',
  },
  {
    id: 'tableau',
    name: 'Tableau',
    description: 'Create advanced visualizations and dashboards',
    category: 'data',
    provider: 'Tableau',
    logo: 'https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/tableau.svg',
    website: 'https://tableau.com',
    isConnected: false,
    isEnabled: false,
    requiredPermissions: ['datasources.read', 'workbooks.create'],
    supportedFeatures: ['Data visualization', 'Interactive dashboards', 'Advanced analytics'],
    setupComplexity: 'advanced',
    pricing: 'paid',
    connectionStatus: 'disconnected',
  },
];

export const mockConnections: IntegrationConnection[] = [
  {
    id: 'conn-slack-1',
    integrationId: 'slack',
    userId: 'user-1',
    credentials: {
      accessToken: 'xoxb-***-***-***',
      webhookUrl: 'https://hooks.slack.com/services/T00000000/B00000000/***',
    },
    settings: {
      syncFrequency: 'real-time',
      enabledFeatures: ['Deal notifications', 'Pipeline updates'],
      customConfig: {
        channel: '#deals',
        mentionUsers: true,
        includeMetrics: false,
      },
    },
    status: 'active',
    connectedAt: new Date('2024-01-01T00:00:00Z'),
    lastSyncAt: new Date('2024-01-15T10:30:00Z'),
  },
  {
    id: 'conn-notion-1',
    integrationId: 'notion',
    userId: 'user-1',
    credentials: {
      accessToken: 'secret_***',
    },
    settings: {
      syncFrequency: 'hourly',
      enabledFeatures: ['Deal sync', 'Document creation'],
      customConfig: {
        databaseId: '***-***-***-***',
        templateId: '***-***-***-***',
        autoSync: true,
      },
    },
    status: 'active',
    connectedAt: new Date('2023-12-15T00:00:00Z'),
    lastSyncAt: new Date('2024-01-14T09:15:00Z'),
  },
  {
    id: 'conn-gdrive-1',
    integrationId: 'google-drive',
    userId: 'user-1',
    credentials: {
      accessToken: 'ya29.***',
      refreshToken: '1//***',
    },
    settings: {
      syncFrequency: 'daily',
      enabledFeatures: ['File storage', 'Document preview'],
      customConfig: {
        folderId: '***folder***',
        autoOrganize: true,
        fileNaming: 'deal-{name}-{date}',
      },
    },
    status: 'active',
    connectedAt: new Date('2023-11-01T00:00:00Z'),
    lastSyncAt: new Date('2024-01-12T14:20:00Z'),
  },
  {
    id: 'conn-pitchbook-1',
    integrationId: 'pitchbook',
    userId: 'user-1',
    credentials: {
      apiKey: 'pb_***_***',
    },
    settings: {
      syncFrequency: 'manual',
      enabledFeatures: ['Company lookup'],
      customConfig: {
        autoEnrich: false,
        dataPoints: ['valuation', 'funding_history'],
      },
    },
    status: 'error',
    connectedAt: new Date('2023-10-01T00:00:00Z'),
    lastSyncAt: new Date('2024-01-10T16:45:00Z'),
    errorMessage: 'API rate limit exceeded. Please check your subscription.',
  },
];

export const mockCustomPlugins: CustomPlugin[] = [
  {
    id: 'plugin-1',
    name: 'Deal Analyzer Pro',
    description: 'Advanced analytics plugin for deal scoring and risk assessment',
    version: '2.1.0',
    author: 'Internal Dev Team',
    uploadedBy: 'user-1',
    uploadedAt: new Date('2024-01-01T00:00:00Z'),
    fileUrl: '/plugins/deal-analyzer-pro-v2.1.0.zip',
    permissions: ['deals:read', 'analytics:advanced'],
    isActive: true,
    isApproved: true,
    approvedBy: 'user-1',
    approvedAt: new Date('2024-01-02T00:00:00Z'),
  },
  {
    id: 'plugin-2',
    name: 'Custom Reports Generator',
    description: 'Generate custom PDF reports with company branding',
    version: '1.3.2',
    author: 'Jane Smith',
    uploadedBy: 'user-2',
    uploadedAt: new Date('2023-12-15T00:00:00Z'),
    fileUrl: '/plugins/custom-reports-v1.3.2.zip',
    permissions: ['export:advanced', 'deals:read'],
    isActive: true,
    isApproved: true,
    approvedBy: 'user-1',
    approvedAt: new Date('2023-12-16T00:00:00Z'),
  },
  {
    id: 'plugin-3',
    name: 'Market Data Enricher',
    description: 'Automatically enrich deals with real-time market data',
    version: '0.9.1',
    author: 'External Contributor',
    uploadedBy: 'user-3',
    uploadedAt: new Date('2024-01-10T00:00:00Z'),
    fileUrl: '/plugins/market-enricher-v0.9.1.zip',
    permissions: ['deals:edit', 'external:api'],
    isActive: false,
    isApproved: false,
  },
];

// Deal Card Editor Mock Data
export const availableTiles: AvailableTile[] = [
  // Basic tiles
  {
    id: 'company-name',
    type: 'text',
    name: 'company_name',
    displayName: 'Company Name',
    description: 'The name of the company or startup',
    category: 'basic',
    icon: 'Building',
    defaultSize: 'medium',
    configurable: false,
  },
  {
    id: 'founder-names',
    type: 'text',
    name: 'founder_names',
    displayName: 'Founder Names',
    description: 'Names of the founding team members',
    category: 'basic',
    icon: 'Users',
    defaultSize: 'medium',
    configurable: true,
  },
  {
    id: 'industry',
    type: 'tags',
    name: 'industry',
    displayName: 'Industry',
    description: 'Industry sector or category',
    category: 'basic',
    icon: 'Tag',
    defaultSize: 'small',
    configurable: true,
  },
  {
    id: 'stage',
    type: 'status',
    name: 'stage',
    displayName: 'Investment Stage',
    description: 'Current stage in the investment pipeline',
    category: 'basic',
    icon: 'Target',
    defaultSize: 'small',
    configurable: false,
  },
  {
    id: 'location',
    type: 'text',
    name: 'location',
    displayName: 'Location',
    description: 'Geographic location of the company',
    category: 'basic',
    icon: 'MapPin',
    defaultSize: 'small',
    configurable: true,
  },

  // Financial tiles
  {
    id: 'funding-amount',
    type: 'number',
    name: 'funding_amount',
    displayName: 'Funding Amount',
    description: 'Amount of funding being raised',
    category: 'financial',
    icon: 'DollarSign',
    defaultSize: 'medium',
    configurable: true,
  },
  {
    id: 'valuation',
    type: 'number',
    name: 'valuation',
    displayName: 'Valuation',
    description: 'Current company valuation',
    category: 'financial',
    icon: 'TrendingUp',
    defaultSize: 'medium',
    configurable: true,
  },
  {
    id: 'revenue',
    type: 'number',
    name: 'revenue',
    displayName: 'Revenue',
    description: 'Annual recurring revenue',
    category: 'financial',
    icon: 'BarChart',
    defaultSize: 'medium',
    configurable: true,
  },
  {
    id: 'burn-rate',
    type: 'number',
    name: 'burn_rate',
    displayName: 'Burn Rate',
    description: 'Monthly cash burn rate',
    category: 'financial',
    icon: 'Flame',
    defaultSize: 'small',
    configurable: true,
  },
  {
    id: 'runway',
    type: 'progress',
    name: 'runway',
    displayName: 'Runway',
    description: 'Months of runway remaining',
    category: 'financial',
    icon: 'Clock',
    defaultSize: 'small',
    configurable: true,
  },

  // Metrics tiles
  {
    id: 'user-count',
    type: 'number',
    name: 'user_count',
    displayName: 'User Count',
    description: 'Total number of users',
    category: 'metrics',
    icon: 'Users',
    defaultSize: 'small',
    configurable: true,
  },
  {
    id: 'growth-rate',
    type: 'progress',
    name: 'growth_rate',
    displayName: 'Growth Rate',
    description: 'Monthly growth percentage',
    category: 'metrics',
    icon: 'TrendingUp',
    defaultSize: 'small',
    configurable: true,
  },
  {
    id: 'customer-acquisition',
    type: 'number',
    name: 'customer_acquisition',
    displayName: 'Customer Acquisition Cost',
    description: 'Cost to acquire a new customer',
    category: 'metrics',
    icon: 'Target',
    defaultSize: 'small',
    configurable: true,
  },
  {
    id: 'retention-rate',
    type: 'progress',
    name: 'retention_rate',
    displayName: 'Retention Rate',
    description: 'Customer retention percentage',
    category: 'metrics',
    icon: 'Shield',
    defaultSize: 'small',
    configurable: true,
  },

  // Team tiles
  {
    id: 'team-size',
    type: 'number',
    name: 'team_size',
    displayName: 'Team Size',
    description: 'Number of employees',
    category: 'team',
    icon: 'Users',
    defaultSize: 'small',
    configurable: true,
  },
  {
    id: 'founder-experience',
    type: 'tags',
    name: 'founder_experience',
    displayName: 'Founder Experience',
    description: 'Previous experience of founders',
    category: 'team',
    icon: 'Award',
    defaultSize: 'medium',
    configurable: true,
  },
  {
    id: 'technical-team',
    type: 'progress',
    name: 'technical_team',
    displayName: 'Technical Team %',
    description: 'Percentage of technical team members',
    category: 'team',
    icon: 'Code',
    defaultSize: 'small',
    configurable: true,
  },

  // Technical tiles
  {
    id: 'technology-stack',
    type: 'tags',
    name: 'technology_stack',
    displayName: 'Technology Stack',
    description: 'Technologies and frameworks used',
    category: 'technical',
    icon: 'Code',
    defaultSize: 'large',
    configurable: true,
  },
  {
    id: 'ip-portfolio',
    type: 'text',
    name: 'ip_portfolio',
    displayName: 'IP Portfolio',
    description: 'Patents and intellectual property',
    category: 'technical',
    icon: 'Shield',
    defaultSize: 'medium',
    configurable: true,
  },
  {
    id: 'ai-insights',
    type: 'chart',
    name: 'ai_insights',
    displayName: 'AI Insights',
    description: 'AI-powered investment insights',
    category: 'custom',
    icon: 'Brain',
    defaultSize: 'large',
    configurable: true,
    requiresIntegration: 'ai-analysis',
  },
  {
    id: 'competitive-analysis',
    type: 'chart',
    name: 'competitive_analysis',
    displayName: 'Competitive Analysis',
    description: 'Market position and competition',
    category: 'custom',
    icon: 'Zap',
    defaultSize: 'large',
    configurable: true,
  },
];

export const dealCardTemplates: DealCardTemplate[] = [
  {
    id: 'default-template',
    name: 'Default Template',
    description: 'Standard deal card layout for all deal types',
    category: 'General',
    tiles: [
      {
        id: 'company-name-tile',
        type: 'text',
        name: 'company_name',
        displayName: 'Company Name',
        description: 'The name of the company',
        category: 'basic',
        icon: 'Building',
        size: 'medium',
        position: { x: 0, y: 0 },
        width: 2,
        height: 1,
        isRequired: true,
      },
      {
        id: 'founder-names-tile',
        type: 'text',
        name: 'founder_names',
        displayName: 'Founders',
        description: 'Founding team members',
        category: 'basic',
        icon: 'Users',
        size: 'medium',
        position: { x: 2, y: 0 },
        width: 2,
        height: 1,
      },
      {
        id: 'industry-tile',
        type: 'tags',
        name: 'industry',
        displayName: 'Industry',
        description: 'Industry sector',
        category: 'basic',
        icon: 'Tag',
        size: 'small',
        position: { x: 0, y: 1 },
        width: 1,
        height: 1,
      },
      {
        id: 'stage-tile',
        type: 'status',
        name: 'stage',
        displayName: 'Stage',
        description: 'Investment stage',
        category: 'basic',
        icon: 'Target',
        size: 'small',
        position: { x: 1, y: 1 },
        width: 1,
        height: 1,
      },
      {
        id: 'funding-amount-tile',
        type: 'number',
        name: 'funding_amount',
        displayName: 'Funding',
        description: 'Funding amount',
        category: 'financial',
        icon: 'DollarSign',
        size: 'medium',
        position: { x: 2, y: 1 },
        width: 2,
        height: 1,
      },
      {
        id: 'location-tile',
        type: 'text',
        name: 'location',
        displayName: 'Location',
        description: 'Company location',
        category: 'basic',
        icon: 'MapPin',
        size: 'small',
        position: { x: 0, y: 2 },
        width: 1,
        height: 1,
      },
      {
        id: 'revenue-tile',
        type: 'number',
        name: 'revenue',
        displayName: 'Revenue',
        description: 'Annual revenue',
        category: 'financial',
        icon: 'BarChart',
        size: 'medium',
        position: { x: 1, y: 2 },
        width: 2,
        height: 1,
      },
      {
        id: 'user-count-tile',
        type: 'number',
        name: 'user_count',
        displayName: 'Users',
        description: 'Total users',
        category: 'metrics',
        icon: 'Users',
        size: 'small',
        position: { x: 3, y: 2 },
        width: 1,
        height: 1,
      },
    ],
    layout: {
      columns: 4,
      rows: 3,
      gap: 12,
    },
    isDefault: true,
    isSystem: true,
    createdBy: 'system',
    createdAt: new Date('2024-01-01T00:00:00Z'),
    updatedAt: new Date('2024-01-01T00:00:00Z'),
    usageCount: 156,
  },
  {
    id: 'saas-template',
    name: 'SaaS Template',
    description: 'Optimized for Software as a Service companies',
    category: 'SaaS',
    tiles: [
      {
        id: 'company-name-tile',
        type: 'text',
        name: 'company_name',
        displayName: 'Company Name',
        description: 'The name of the company',
        category: 'basic',
        icon: 'Building',
        size: 'medium',
        position: { x: 0, y: 0 },
        width: 2,
        height: 1,
        isRequired: true,
      },
      {
        id: 'founder-names-tile',
        type: 'text',
        name: 'founder_names',
        displayName: 'Founders',
        description: 'Founding team members',
        category: 'basic',
        icon: 'Users',
        size: 'medium',
        position: { x: 2, y: 0 },
        width: 2,
        height: 1,
      },
      {
        id: 'technology-stack-tile',
        type: 'tags',
        name: 'technology_stack',
        displayName: 'Tech Stack',
        description: 'Technologies used',
        category: 'technical',
        icon: 'Code',
        size: 'large',
        position: { x: 0, y: 1 },
        width: 4,
        height: 1,
        conditionalLogic: [
          {
            field: 'industry',
            operator: 'equals',
            value: 'SaaS',
          },
        ],
      },
      {
        id: 'revenue-tile',
        type: 'number',
        name: 'revenue',
        displayName: 'MRR',
        description: 'Monthly recurring revenue',
        category: 'financial',
        icon: 'BarChart',
        size: 'medium',
        position: { x: 0, y: 2 },
        width: 2,
        height: 1,
      },
      {
        id: 'user-count-tile',
        type: 'number',
        name: 'user_count',
        displayName: 'Active Users',
        description: 'Monthly active users',
        category: 'metrics',
        icon: 'Users',
        size: 'medium',
        position: { x: 2, y: 2 },
        width: 2,
        height: 1,
      },
      {
        id: 'growth-rate-tile',
        type: 'progress',
        name: 'growth_rate',
        displayName: 'Growth Rate',
        description: 'Monthly growth percentage',
        category: 'metrics',
        icon: 'TrendingUp',
        size: 'small',
        position: { x: 0, y: 3 },
        width: 1,
        height: 1,
      },
      {
        id: 'retention-rate-tile',
        type: 'progress',
        name: 'retention_rate',
        displayName: 'Retention',
        description: 'Customer retention rate',
        category: 'metrics',
        icon: 'Shield',
        size: 'small',
        position: { x: 1, y: 3 },
        width: 1,
        height: 1,
      },
      {
        id: 'customer-acquisition-tile',
        type: 'number',
        name: 'customer_acquisition',
        displayName: 'CAC',
        description: 'Customer acquisition cost',
        category: 'metrics',
        icon: 'Target',
        size: 'small',
        position: { x: 2, y: 3 },
        width: 1,
        height: 1,
      },
      {
        id: 'funding-amount-tile',
        type: 'number',
        name: 'funding_amount',
        displayName: 'Funding',
        description: 'Funding amount',
        category: 'financial',
        icon: 'DollarSign',
        size: 'small',
        position: { x: 3, y: 3 },
        width: 1,
        height: 1,
      },
    ],
    layout: {
      columns: 4,
      rows: 4,
      gap: 12,
    },
    isDefault: false,
    isSystem: true,
    createdBy: 'system',
    createdAt: new Date('2024-01-01T00:00:00Z'),
    updatedAt: new Date('2024-01-01T00:00:00Z'),
    usageCount: 89,
  },
  {
    id: 'deeptech-template',
    name: 'Deep Tech Template',
    description: 'Specialized for deep technology and research-based companies',
    category: 'Deep Tech',
    tiles: [
      {
        id: 'company-name-tile',
        type: 'text',
        name: 'company_name',
        displayName: 'Company Name',
        description: 'The name of the company',
        category: 'basic',
        icon: 'Building',
        size: 'medium',
        position: { x: 0, y: 0 },
        width: 2,
        height: 1,
        isRequired: true,
      },
      {
        id: 'founder-experience-tile',
        type: 'tags',
        name: 'founder_experience',
        displayName: 'Founder Experience',
        description: 'Academic and industry background',
        category: 'team',
        icon: 'Award',
        size: 'medium',
        position: { x: 2, y: 0 },
        width: 2,
        height: 1,
      },
      {
        id: 'ip-portfolio-tile',
        type: 'text',
        name: 'ip_portfolio',
        displayName: 'IP Portfolio',
        description: 'Patents and intellectual property',
        category: 'technical',
        icon: 'Shield',
        size: 'large',
        position: { x: 0, y: 1 },
        width: 4,
        height: 1,
      },
      {
        id: 'technical-team-tile',
        type: 'progress',
        name: 'technical_team',
        displayName: 'Technical Team %',
        description: 'Percentage of technical staff',
        category: 'team',
        icon: 'Code',
        size: 'small',
        position: { x: 0, y: 2 },
        width: 1,
        height: 1,
      },
      {
        id: 'funding-amount-tile',
        type: 'number',
        name: 'funding_amount',
        displayName: 'Funding',
        description: 'R&D funding amount',
        category: 'financial',
        icon: 'DollarSign',
        size: 'medium',
        position: { x: 1, y: 2 },
        width: 2,
        height: 1,
      },
      {
        id: 'stage-tile',
        type: 'status',
        name: 'stage',
        displayName: 'Development Stage',
        description: 'Technology development stage',
        category: 'basic',
        icon: 'Target',
        size: 'small',
        position: { x: 3, y: 2 },
        width: 1,
        height: 1,
      },
      {
        id: 'competitive-analysis-tile',
        type: 'chart',
        name: 'competitive_analysis',
        displayName: 'Market Analysis',
        description: 'Competitive landscape analysis',
        category: 'custom',
        icon: 'Zap',
        size: 'large',
        position: { x: 0, y: 3 },
        width: 4,
        height: 1,
      },
    ],
    layout: {
      columns: 4,
      rows: 4,
      gap: 12,
    },
    isDefault: false,
    isSystem: true,
    createdBy: 'system',
    createdAt: new Date('2024-01-01T00:00:00Z'),
    updatedAt: new Date('2024-01-01T00:00:00Z'),
    usageCount: 34,
  },
  {
    id: 'custom-template-1',
    name: 'My Custom Template',
    description: 'Custom template for biotech deals',
    category: 'Biotech',
    tiles: [
      {
        id: 'company-name-tile',
        type: 'text',
        name: 'company_name',
        displayName: 'Company Name',
        description: 'The name of the company',
        category: 'basic',
        icon: 'Building',
        size: 'medium',
        position: { x: 0, y: 0 },
        width: 3,
        height: 1,
        isRequired: true,
      },
      {
        id: 'stage-tile',
        type: 'status',
        name: 'stage',
        displayName: 'Stage',
        description: 'Investment stage',
        category: 'basic',
        icon: 'Target',
        size: 'small',
        position: { x: 3, y: 0 },
        width: 1,
        height: 1,
      },
      {
        id: 'ai-insights-tile',
        type: 'chart',
        name: 'ai_insights',
        displayName: 'AI Investment Score',
        description: 'AI-powered investment insights',
        category: 'custom',
        icon: 'Brain',
        size: 'large',
        position: { x: 0, y: 1 },
        width: 4,
        height: 2,
      },
      {
        id: 'funding-amount-tile',
        type: 'number',
        name: 'funding_amount',
        displayName: 'Funding',
        description: 'Funding amount',
        category: 'financial',
        icon: 'DollarSign',
        size: 'medium',
        position: { x: 0, y: 3 },
        width: 2,
        height: 1,
      },
      {
        id: 'valuation-tile',
        type: 'number',
        name: 'valuation',
        displayName: 'Valuation',
        description: 'Company valuation',
        category: 'financial',
        icon: 'TrendingUp',
        size: 'medium',
        position: { x: 2, y: 3 },
        width: 2,
        height: 1,
      },
    ],
    layout: {
      columns: 4,
      rows: 4,
      gap: 12,
    },
    isDefault: false,
    isSystem: false,
    createdBy: 'user-1',
    createdAt: new Date('2024-01-10T00:00:00Z'),
    updatedAt: new Date('2024-01-12T00:00:00Z'),
    usageCount: 12,
  },
];