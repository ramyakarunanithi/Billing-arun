import { QRCodeSVG } from 'qrcode.react';
import { Box, Stack, Typography, Chip, useTheme } from '@mui/material';
import QrCode2RoundedIcon from '@mui/icons-material/QrCode2Rounded';

/**
 * "Scan & Pay" UPI QR block — generates a standard UPI deep link
 * (upi://pay?...) encoded as a QR code. Any UPI app (Google Pay, PhonePe,
 * Paytm, BHIM...) can scan this and it opens pre-filled with the payee,
 * amount, and a note referencing the bill — the customer just confirms
 * and pays, no manual entry needed.
 *
 * Renders nothing if there's no UPI ID configured or nothing left to pay.
 *
 * Props:
 *  - upiId:      business UPI ID, e.g. "arunagri@okaxis"   (settings.upiId)
 *  - payeeName:  business display name shown in the paying app
 *  - amount:     amount to collect (usually the bill's balance due)
 *  - note:       short transaction note, e.g. the bill number
 */
const UpiQrCode = ({ upiId, payeeName, amount, note, size = 140 }) => {
  const theme = useTheme();
  const dark = theme.palette.mode === 'dark';

  if (!upiId || !amount || amount <= 0) return null;

  const upiUrl =
    `upi://pay?pa=${encodeURIComponent(upiId)}` +
    `&pn=${encodeURIComponent(payeeName || 'Business')}` +
    `&am=${Number(amount).toFixed(2)}` +
    `&cu=INR` +
    `&tn=${encodeURIComponent(note || 'Bill Payment')}`;

  return (
    <Box
      sx={{
        borderRadius: 3,
        border: (t) => `1px dashed ${t.palette.divider}`,
        bgcolor: dark ? 'rgba(31,174,124,0.06)' : 'rgba(21,122,86,0.03)',
        p: 2.5,
        textAlign: 'center',
      }}
    >
      <Stack direction="row" spacing={0.75} alignItems="center" justifyContent="center" sx={{ mb: 1.5 }}>
        <QrCode2RoundedIcon fontSize="small" sx={{ color: 'primary.main' }} />
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
          Scan &amp; Pay via UPI
        </Typography>
      </Stack>

      <Box
        sx={{
          display: 'inline-block',
          p: 1.25,
          borderRadius: 2,
          bgcolor: '#fff',
          boxShadow: (t) => t.customShadows?.card,
        }}
      >
        <QRCodeSVG value={upiUrl} size={size} bgColor="#ffffff" fgColor="#0E3B2C" level="M" includeMargin={false} />
      </Box>

      <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1.25 }}>
        {upiId}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.25 }}>
        Amount: ₹{Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
      </Typography>

      <Stack direction="row" spacing={0.75} justifyContent="center" flexWrap="wrap" sx={{ mt: 1.5 }}>
        {['Google Pay', 'PhonePe', 'Paytm', 'BHIM'].map((app) => (
          <Chip key={app} label={app} size="small" variant="outlined" sx={{ fontWeight: 600 }} />
        ))}
      </Stack>
    </Box>
  );
};

export default UpiQrCode;
