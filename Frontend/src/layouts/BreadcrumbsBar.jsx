import { Breadcrumbs, Link, Typography } from '@mui/material';
import { Link as RouterLink, useLocation } from 'react-router-dom';

const labels = {
  patients: 'Patients',
  new: 'Register',
  edit: 'Edit',
  vitals: 'Vitals',
  twins: 'Health Twin',
  consents: 'Consent',
  fhir: 'FHIR',
};

export default function BreadcrumbsBar() {
  const location = useLocation();
  const parts = location.pathname.split('/').filter(Boolean);

  if (parts.length === 0) {
    return <Typography color="text.secondary" sx={{ mb: 2 }}>Dashboard</Typography>;
  }

  let path = '';
  return (
    <Breadcrumbs sx={{ mb: 2 }}>
      <Link component={RouterLink} to="/" underline="hover" color="inherit">Dashboard</Link>
      {parts.map((part, index) => {
        path += `/${part}`;
        const label = labels[part] || part;
        const last = index === parts.length - 1;
        return last ? (
          <Typography color="text.primary" key={path}>{label}</Typography>
        ) : (
          <Link component={RouterLink} to={path} underline="hover" color="inherit" key={path}>{label}</Link>
        );
      })}
    </Breadcrumbs>
  );
}