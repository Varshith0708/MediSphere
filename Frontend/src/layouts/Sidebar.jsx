import { Box, Divider, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography } from '@mui/material';
import { NavLink, useLocation } from 'react-router-dom';
import { MdLocalHospital } from 'react-icons/md';
import { navigationItems } from './navigation.js';

export const drawerWidth = 264;

function SidebarContent() {
  const location = useLocation();

  return (
    <Box sx={{ height: '100%', background: '#ffffff' }}>
      <Toolbar sx={{ gap: 1.5 }}>
        <Box sx={{ color: 'primary.main', fontSize: 32, display: 'grid', placeItems: 'center' }}>
          <MdLocalHospital />
        </Box>
        <Box>
          <Typography variant="h6" color="primary.main">MediSphere</Typography>
          <Typography variant="caption" color="text.secondary">Digital Twin Platform</Typography>
        </Box>
      </Toolbar>
      <Divider />
      <List sx={{ px: 1.5, py: 2 }}>
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const selected = item.path === '/' ? location.pathname === '/' : location.pathname.startsWith(item.path);
          return (
            <ListItemButton
              key={item.path}
              component={NavLink}
              to={item.path}
              selected={selected}
              sx={{ borderRadius: 2, mb: 0.5 }}
            >
              <ListItemIcon sx={{ minWidth: 38, color: selected ? 'primary.main' : 'text.secondary', fontSize: 22 }}>
                <Icon />
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                slotProps={{ primary: { sx: { fontWeight: selected ? 700 : 500 } } }}
              />
            </ListItemButton>
          );
        })}
      </List>
    </Box>
  );
}

export default function Sidebar({ mobileOpen, onClose }) {
  return (
    <>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { width: drawerWidth } }}
      >
        <SidebarContent />
      </Drawer>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box', borderRight: '1px solid #e6eef5' },
        }}
        open
      >
        <SidebarContent />
      </Drawer>
    </>
  );
}