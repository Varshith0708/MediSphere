import { Box, Container, Toolbar } from '@mui/material';
import { Outlet } from 'react-router-dom';
import { useState } from 'react';
import BreadcrumbsBar from './BreadcrumbsBar.jsx';
import Sidebar, { drawerWidth } from './Sidebar.jsx';
import TopNavbar from './TopNavbar.jsx';

export default function MainLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <TopNavbar onMenuClick={() => setMobileOpen(true)} />
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <Box component="main" sx={{ flexGrow: 1, width: { md: `calc(100% - ${drawerWidth}px)` } }}>
        <Toolbar />
        <Container maxWidth="xl" sx={{ py: { xs: 2, md: 3 } }}>
          <BreadcrumbsBar />
          <Outlet />
        </Container>
      </Box>
    </Box>
  );
}