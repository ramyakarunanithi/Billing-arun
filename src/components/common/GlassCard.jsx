import { forwardRef } from 'react';
import { Paper, useTheme } from '@mui/material';
import { glassSx, glassSxHover } from '../../theme';

/**
 * Premium surface card (Stripe/Zoho-style): a crisp bordered white/dark
 * surface with a soft layered shadow, used across dashboard/report cards.
 * Pass any Paper props through; sx is merged on top of the base surface.
 *
 * Wrapped in forwardRef because MUI transition components (Fade, Grow,
 * Collapse...) attach a ref directly to their child's DOM node — without
 * forwardRef here that ref resolves to null and the transition throws
 * ("Cannot read properties of null (reading 'scrollTop')").
 */
const GlassCard = forwardRef(({ children, sx = {}, hoverLift = true, ...rest }, ref) => {
  const theme = useTheme();
  const dark = theme.palette.mode === 'dark';

  return (
    <Paper
      ref={ref}
      elevation={0}
      sx={{
        ...glassSx(dark),
        borderRadius: 3,
        p: 3,
        transition: 'transform 0.22s cubic-bezier(0.4,0,0.2,1), box-shadow 0.22s cubic-bezier(0.4,0,0.2,1)',
        ...(hoverLift && {
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: glassSxHover(dark),
          },
        }),
        ...sx,
      }}
      {...rest}
    >
      {children}
    </Paper>
  );
});

GlassCard.displayName = 'GlassCard';

export default GlassCard;
