import { Box, Stack, Typography, useTheme, alpha } from '@mui/material';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import GlassCard from './GlassCard';

/**
 * Color-coded KPI card. Each metric gets its own accent color washed
 * across the card as a soft tint (not just a tiny icon chip), a solid
 * color icon badge, and a large tabular-figure headline — designed so
 * four cards in a row read as four distinct signals at a glance.
 */
const StatCard = ({ label, value, icon, accent, trend, trendUp = true }) => {
  const theme = useTheme();
  const dark = theme.palette.mode === 'dark';
  const color = accent || theme.palette.primary.main;

  return (
    <GlassCard hoverLift sx={{ height: '100%', position: 'relative', overflow: 'hidden' }}>
      {/* soft color wash from the top-right corner */}
      <Box
        sx={{
          position: 'absolute',
          top: -36,
          right: -36,
          width: 140,
          height: 140,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${alpha(color, dark ? 0.28 : 0.16)}, transparent 72%)`,
        }}
      />
      <Stack spacing={1.75} sx={{ position: 'relative' }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between">
          <Typography variant="overline" color="text.secondary">
            {label}
          </Typography>
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: '12px',
              display: 'grid',
              placeItems: 'center',
              color: '#fff',
              bgcolor: color,
              boxShadow: `0 6px 16px ${alpha(color, 0.4)}`,
            }}
          >
            {icon}
          </Box>
        </Stack>
        <Typography variant="h3" sx={{ fontVariantNumeric: 'tabular-nums', lineHeight: 1.1 }}>
          {value}
        </Typography>
        {trend && (
          <Stack direction="row" spacing={0.5} alignItems="center">
            {trendUp && <TrendingUpRoundedIcon sx={{ fontSize: 16, color: 'success.main' }} />}
            <Typography variant="caption" color={trendUp ? 'success.main' : 'text.secondary'} sx={{ fontWeight: 700 }}>
              {trend}
            </Typography>
          </Stack>
        )}
      </Stack>
    </GlassCard>
  );
};

export default StatCard;
