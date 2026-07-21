import { AppBar, Avatar, Box, Button, IconButton, Stack, Toolbar, Typography } from '@mui/material';
import { MdLogout, MdMenu } from 'react-icons/md';
import { useAuth } from '../context/AuthContext.jsx';
import { drawerWidth } from './Sidebar.jsx';

export default function TopNavbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const initials = (user?.name || user?.username || 'M').slice(0, 1).toUpperCase();

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        width: { md: `calc(100% - ${drawerWidth}px)` },
        ml: { md: `${drawerWidth}px` },
        background: 'rgba(255, 255, 255, 0.92)',
        color: 'text.primary',
        borderBottom: '1px solid #e6eef5',
        backdropFilter: 'blur(10px)',
      }}
    >
      <Toolbar>
        <IconButton edge="start" onClick={onMenuClick} sx={{ mr: 1, display: { md: 'none' } }}>
          <MdMenu />
        </IconButton>
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="subtitle1" fontWeight={700}>Milestone 1 Operations</Typography>
          <Typography variant="caption" color="text.secondary">Gateway-connected healthcare workspace</Typography>
        </Box>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36 }}>{initials}</Avatar>
          <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
            <Typography variant="body2" fontWeight={700}>{user?.name || user?.username}</Typography>
            <Typography variant="caption" color="text.secondary">Authenticated</Typography>
          </Box>
          <Button startIcon={<MdLogout />} variant="outlined" onClick={() => logout()}>
            Logout
          </Button>
        </Stack>
      </Toolbar>
    </AppBar>
  );
}