import { AppBar, Toolbar, IconButton, Typography, Stack, Tooltip, useMediaQuery, useTheme, InputBase, Box, Avatar, alpha } from '@mui/material';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { useLocation, useNavigate } from 'react-router-dom';
import { useThemeMode } from '../../context/ThemeModeContext';
import { useApp } from '../../context/AppContext';
import { DRAWER_WIDTH } from './Sidebar';

const TITLES = {
  '/': 'Dashboard',
  '/customers': 'Customers',
  '/billing': 'Billing',
  '/reports': 'Reports',
  '/settings': 'Settings',
};

const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || 'A';

const Topbar = ({ onMenuClick }) => {
  const theme = useTheme();
  const { mode, toggleMode } = useThemeMode();
  const { settings } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

  const title = TITLES[location.pathname] || (location.pathname.startsWith('/invoice') ? 'Invoice' : 'Arun Agriculture');

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
        ml: { md: `${DRAWER_WIDTH}px` },
        bgcolor: (t) => alpha(t.palette.background.default, 0.75),
        backdropFilter: 'blur(14px)',
        color: 'text.primary',
        borderBottom: `1px solid ${theme.palette.divider}`,
      }}
    >
      <Toolbar sx={{ gap: 1.5, py: 1 }}>
        {!isDesktop && (
          <IconButton edge="start" onClick={onMenuClick}>
            <MenuRoundedIcon />
          </IconButton>
        )}
        <Typography variant="h6" sx={{ flexShrink: 0, mr: 1 }}>
          {title}
        </Typography>

        <Box
          onClick={() => navigate('/customers')}
          sx={{
            display: { xs: 'none', sm: 'flex' },
            alignItems: 'center',
            gap: 1,
            flexGrow: 1,
            maxWidth: 340,
            px: 1.75,
            py: 0.9,
            borderRadius: 999,
            bgcolor: (t) => (t.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(13,31,23,0.045)'),
            border: (t) => `1px solid ${t.palette.divider}`,
            cursor: 'pointer',
            transition: 'border-color 0.15s ease',
            '&:hover': { borderColor: 'primary.main' },
          }}
        >
          <SearchRoundedIcon sx={{ fontSize: 19, color: 'text.secondary' }} />
          <InputBase
            placeholder="Search customers, bills..."
            readOnly
            sx={{ fontSize: '0.85rem', flexGrow: 1, cursor: 'pointer', color: 'text.secondary' }}
          />
        </Box>

        <Box sx={{ flexGrow: 1 }} />

        <Stack direction="row" spacing={1} alignItems="center">
          <Tooltip title={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}>
            <IconButton onClick={toggleMode} color="inherit">
              {mode === 'light' ? <DarkModeRoundedIcon /> : <LightModeRoundedIcon />}
            </IconButton>
          </Tooltip>
          <Avatar
            onClick={() => navigate('/settings')}
            sx={{
              width: 34, height: 34, fontSize: 13, fontWeight: 700, cursor: 'pointer',
              bgcolor: 'primary.main', color: '#fff',
            }}
            src={settings.logo || undefined}
          >
            {!settings.logo && initials(settings.businessName)}
          </Avatar>
        </Stack>
      </Toolbar>
    </AppBar>
  );
};

export default Topbar;
