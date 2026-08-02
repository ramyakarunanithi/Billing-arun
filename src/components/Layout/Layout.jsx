import { useState } from 'react';
import { Box } from '@mui/material';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar, { DRAWER_WIDTH } from './Sidebar';
import Topbar from './Topbar';

const Layout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar variant="permanent" />
      <Sidebar variant="temporary" mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <Box sx={{ flexGrow: 1, width: { md: `calc(100% - ${DRAWER_WIDTH}px)` } }}>
        <Topbar onMenuClick={() => setMobileOpen(true)} />
        <Box
          component="main"
          key={location.pathname}
          sx={{
            p: { xs: 2, sm: 3, md: 4 },
            maxWidth: 1400,
            mx: 'auto',
            animation: 'pageIn 0.32s cubic-bezier(0.4,0,0.2,1)',
            '@keyframes pageIn': {
              from: { opacity: 0, transform: 'translateY(8px)' },
              to: { opacity: 1, transform: 'translateY(0)' },
            },
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default Layout;
