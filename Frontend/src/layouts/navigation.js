import { MdDashboard, MdFavorite, MdFolderShared, MdHealthAndSafety, MdPeople, MdScience, MdAnalytics, MdSettings, MdTrendingUp, MdShare, MdMonitorHeart, MdNotificationsActive } from 'react-icons/md';

export const navigationItems = [
  { label: 'Dashboard', path: '/', icon: MdDashboard },
  { label: 'Patients', path: '/patients', icon: MdPeople },
  { label: 'Alerts', path: '/alerts', icon: MdNotificationsActive },
  { label: 'Monitoring', path: '/monitoring', icon: MdMonitorHeart },
  { label: 'Vitals', path: '/vitals', icon: MdFavorite },
  { label: 'Health Twin', path: '/twins', icon: MdHealthAndSafety },
  { label: 'Consent', path: '/consents', icon: MdFolderShared },
  { label: 'FHIR', path: '/fhir', icon: MdScience },
  { label: 'AI Analytics', path: '/ai-analytics', icon: MdAnalytics },
  { label: 'Models Versioning', path: '/models', icon: MdSettings },
  { label: 'Model Validation', path: '/validation', icon: MdTrendingUp },
  { label: 'Federated Learning', path: '/federated', icon: MdShare },
];