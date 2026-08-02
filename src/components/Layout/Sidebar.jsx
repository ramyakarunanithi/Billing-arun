import { Box, Drawer, Stack, Typography, List, ListItemButton, ListItemIcon, ListItemText, Divider, useTheme } from '@mui/material';
import { NavLink, useLocation } from 'react-router-dom';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import AssessmentRoundedIcon from '@mui/icons-material/AssessmentRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import GrassRoundedIcon from '@mui/icons-material/GrassRounded';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/calculations';
import { heroGradient } from '../../theme';

export const DRAWER_WIDTH = 256;

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/', icon: <DashboardRoundedIcon /> },
  { label: 'Customers', path: '/customers', icon: <GroupsRoundedIcon /> },
  { label: 'Billing', path: '/billing', icon: <ReceiptLongRoundedIcon /> },
  { label: 'Reports', path: '/reports', icon: <AssessmentRoundedIcon /> },
  { label: 'Settings', path: '/settings', icon: <SettingsRoundedIcon /> },
];

const Sidebar = ({ mobileOpen, onClose, variant = 'permanent' }) => {
  const theme = useTheme();
  const location = useLocation();
  const { settings, stats } = useApp();
  const dark = theme.palette.mode === 'dark';

  const content = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: dark ? '#0A1512' : '#0E3B2C',
        color: '#EAF3EC',
      }}
    >
      {/* Logo block with subtle gradient wash */}
      <Box sx={{ position: 'relative', overflow: 'hidden', px: 3, py: 3 }}>
        <Box sx={{ position: 'absolute', inset: 0, background: heroGradient, opacity: dark ? 0.25 : 0.5 }} />
        <Stack direction="row" alignItems="center" spacing={1.25} sx={{ position: 'relative' }}>
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: '12px',
              display: 'grid',
              placeItems: 'center',
              bgcolor: 'secondary.main',
              color: '#1B2420',
              boxShadow: '0 4px 14px rgba(0,0,0,0.25)',
            }}
          >
            <GrassRoundedIcon />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h6" noWrap sx={{ lineHeight: 1.1, color: '#fff' }}>
              Arun Agriculture
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.65, letterSpacing: '0.06em' }}>
              BILLING SYSTEM
            </Typography>
          </Box>
        </Stack>
      </Box>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />

      <List sx={{ px: 1.5, py: 2, flexGrow: 1 }}>
        {NAV_ITEMS.map((item) => {
          const active = location.pathname === item.path;
          return (
            <ListItemButton
              key={item.path}
              component={NavLink}
              to={item.path}
              onClick={onClose}
              selected={active}
              sx={{
                position: 'relative',
                borderRadius: 2.5,
                mb: 0.6,
                py: 1.1,
                pl: active ? 1.75 : 2,
                color: active ? '#fff' : 'rgba(255,255,255,0.72)',
                transition: 'background-color 0.18s ease, padding-left 0.18s ease',
                '&.Mui-selected': {
                  bgcolor: 'rgba(31,174,124,0.20)',
                  '&:hover': { bgcolor: 'rgba(31,174,124,0.26)' },
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    left: 0,
                    top: '20%',
                    bottom: '20%',
                    width: 3,
                    borderRadius: 4,
                    bgcolor: 'secondary.main',
                  },
                },
                '&:hover': { bgcolor: 'rgba(255,255,255,0.06)' },
              }}
            >
              <ListItemIcon
                sx={{
                  color: 'inherit',
                  minWidth: 38,
                  '& svg': { fontSize: 21 },
                }}
              >
                {item.icon}
              </ListItemIcon>
              <ListItemText primaryTypographyProps={{ fontWeight: active ? 700 : 500, fontSize: '0.92rem' }}>
                {item.label}
              </ListItemText>
            </ListItemButton>
          );
        })}
      </List>

      {/* Quick revenue snapshot */}
      <Box sx={{ mx: 2, mb: 2, p: 2, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
          <BoltRoundedIcon sx={{ fontSize: 16, color: 'secondary.main' }} />
          <Typography variant="caption" sx={{ opacity: 0.75, fontWeight: 700, letterSpacing: '0.04em' }}>
            TOTAL REVENUE
          </Typography>
        </Stack>
        <Typography variant="h6" sx={{ color: '#fff' }}>{formatCurrency(stats.revenue)}</Typography>
      </Box>

      <Box sx={{ px: 2.5, pb: 2.5, opacity: 0.55 }}>
        <Typography variant="caption" noWrap display="block">{settings.businessName}</Typography>
        <Typography variant="caption" display="block">
          © {new Date().getFullYear()} · Naduvu Machine Services
        </Typography>
      </Box>
    </Box>
  );

  if (variant === 'temporary') {
    return (
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}
      >
        {content}
      </Drawer>
    );
  }

  return (
    <Drawer
      variant="permanent"
      sx={{
        display: { xs: 'none', md: 'block' },
        width: DRAWER_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': { width: DRAWER_WIDTH, border: 'none' },
      }}
      open
    >
      {content}
    </Drawer>
  );
};

export default Sidebar;
