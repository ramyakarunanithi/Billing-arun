import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Paper, Grid, Stack, Typography, Divider, Table, TableHead, TableBody, TableRow, TableCell,
  Button, Chip, Avatar, Fade
} from '@mui/material';
import PrintRoundedIcon from '@mui/icons-material/PrintRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import GrassRoundedIcon from '@mui/icons-material/GrassRounded';
import dayjs from 'dayjs';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/calculations';
import { generateInvoicePDF } from '../utils/pdfGenerator';
import { heroGradient } from '../theme';
import UpiQrCode from '../components/common/UpiQrCode';

const Invoice = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { bills, settings } = useApp();
  const bill = bills.find((b) => b.id === id);
  const showQr = !!(settings.upiId && bill && bill.balance > 0);

  if (!bill) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Typography variant="h6">Invoice not found</Typography>
        <Button sx={{ mt: 2 }} onClick={() => navigate('/billing')}>Back to Billing</Button>
      </Box>
    );
  }

  return (
    <Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 2.5 }}
        className="no-print"
      >
        <Button startIcon={<ArrowBackRoundedIcon />} onClick={() => navigate('/billing')}>
          Back
        </Button>
        <Stack direction="row" spacing={1.5}>
          <Button variant="outlined" startIcon={<PrintRoundedIcon />} onClick={() => window.print()}>
            Print Invoice
          </Button>
          <Button variant="contained" startIcon={<DownloadRoundedIcon />} onClick={() => generateInvoicePDF(bill, settings)}>
            Download PDF
          </Button>
        </Stack>
      </Stack>

      <Fade in timeout={450}>
      <Paper
        id="invoice-sheet"
        elevation={0}
        sx={{
          maxWidth: 820,
          mx: 'auto',
          borderRadius: 3,
          overflow: 'hidden',
          border: (t) => `1px solid ${t.palette.divider}`,
          boxShadow: (t) => t.customShadows?.card,
        }}
      >
        {/* Header band */}
        <Box sx={{ background: heroGradient, color: '#fff', px: { xs: 3, sm: 5 }, py: 4, position: 'relative', overflow: 'hidden' }}>
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              opacity: 0.12,
              backgroundImage:
                'repeating-linear-gradient(115deg, rgba(255,255,255,0.6) 0px, rgba(255,255,255,0.6) 1.5px, transparent 1.5px, transparent 30px)',
            }}
          />
          <Box sx={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, bgcolor: 'secondary.main' }} />
          <Grid container justifyContent="space-between" alignItems="center" sx={{ position: 'relative' }}>
            <Grid item>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Avatar
                  src={settings.logo || undefined}
                  sx={{ bgcolor: 'secondary.main', color: '#1B2420', width: 52, height: 52 }}
                >
                  {!settings.logo && <GrassRoundedIcon />}
                </Avatar>
                <Box>
                  <Typography variant="h5" sx={{ color: '#fff' }}>{settings.businessName}</Typography>
                  <Typography variant="caption" sx={{ opacity: 0.75 }}>{settings.address}</Typography>
                  <Typography variant="caption" display="block" sx={{ opacity: 0.75 }}>
                    Mobile: {settings.mobile}
                  </Typography>
                </Box>
              </Stack>
            </Grid>
            <Grid item sx={{ textAlign: { xs: 'left', sm: 'right' }, mt: { xs: 2, sm: 0 } }}>
              <Typography variant="overline" sx={{ opacity: 0.75 }}>Invoice</Typography>
              <Typography variant="h6" sx={{ fontFamily: '"JetBrains Mono", monospace' }}>{bill.billNumber}</Typography>
              <Typography variant="body2" sx={{ opacity: 0.85 }}>{dayjs(bill.billDate).format('DD MMMM YYYY')}</Typography>
            </Grid>
          </Grid>
        </Box>

        <Box sx={{ px: { xs: 3, sm: 5 }, py: 4 }}>
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6}>
              <Typography variant="overline" color="text.secondary">Bill To</Typography>
              <Typography variant="h6">{bill.customerName}</Typography>
              <Typography variant="body2" color="text.secondary">Mobile: {bill.mobile}</Typography>
              <Typography variant="body2" color="text.secondary">Village: {bill.village}</Typography>
            </Grid>
            <Grid item xs={12} sm={6} sx={{ textAlign: { sm: 'right' } }}>
              <Typography variant="overline" color="text.secondary">Status</Typography>
              <Box>
                <Chip
                  label={bill.balance > 0 ? `Balance Due · ${formatCurrency(bill.balance)}` : 'Fully Paid'}
                  color={bill.balance > 0 ? 'warning' : 'success'}
                  sx={{ fontWeight: 700 }}
                />
              </Box>
            </Grid>
          </Grid>

          <Table size="small" sx={{ mb: 3, borderRadius: 2, overflow: 'hidden' }}>
            <TableHead>
              <TableRow sx={{ '& .MuiTableCell-root': { bgcolor: 'primary.dark', color: '#fff' } }}>
                <TableCell>Description</TableCell>
                <TableCell>Machine</TableCell>
                <TableCell>Crop</TableCell>
                <TableCell align="right">Acres</TableCell>
                <TableCell align="right">Rate/Acre</TableCell>
                <TableCell align="right">Amount</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Naduvu (Paddy Planting) Work</TableCell>
                <TableCell>{bill.machineType}</TableCell>
                <TableCell>{bill.cropType}</TableCell>
                <TableCell align="right">{Number(bill.acres).toFixed(2)}</TableCell>
                <TableCell align="right">{formatCurrency(bill.ratePerAcre)}</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>{formatCurrency(bill.subtotal)}</TableCell>
              </TableRow>
            </TableBody>
          </Table>

          <Grid container spacing={3}>
            {showQr && (
              <Grid item xs={12} sm={5}>
                <UpiQrCode upiId={settings.upiId} payeeName={settings.businessName} amount={bill.balance} note={bill.billNumber} />
              </Grid>
            )}
            <Grid item xs={12} sm={showQr ? 7 : 12}>
              <Grid container justifyContent="flex-end">
                <Grid item xs={12} sm={showQr ? 12 : 6} md={showQr ? 9 : 5}>
                  <Stack spacing={1.25}>
                    <SummaryRow label="Subtotal" value={formatCurrency(bill.subtotal)} />
                    <SummaryRow label="Extra Charges" value={`+ ${formatCurrency(bill.extraCharges)}`} />
                    <SummaryRow label="Discount" value={`- ${formatCurrency(bill.discount)}`} />
                    <Divider />
                    <Box
                      sx={{
                        bgcolor: (t) => (t.palette.mode === 'dark' ? 'rgba(47,158,110,0.12)' : 'rgba(30,107,76,0.08)'),
                        borderRadius: 1.5,
                        px: 1.5,
                        py: 1,
                        mx: -1.5,
                      }}
                    >
                      <SummaryRow label="Grand Total" value={formatCurrency(bill.grandTotal)} bold />
                    </Box>
                    <SummaryRow label="Advance Paid" value={`- ${formatCurrency(bill.advancePaid)}`} />
                    <Divider />
                <Box
                  sx={{
                    bgcolor: (t) =>
                      bill.balance > 0
                        ? t.palette.mode === 'dark' ? 'rgba(221,165,58,0.14)' : 'rgba(198,145,46,0.10)'
                        : t.palette.mode === 'dark' ? 'rgba(31,174,124,0.14)' : 'rgba(21,122,86,0.08)',
                    borderRadius: 1.5,
                    px: 1.5,
                    py: 1,
                    mx: -1.5,
                  }}
                >
                  <SummaryRow
                    label="Balance Due"
                    value={formatCurrency(bill.balance)}
                    bold
                    color={bill.balance > 0 ? 'secondary.main' : 'success.main'}
                  />
                </Box>
                  </Stack>
                </Grid>
              </Grid>
            </Grid>
          </Grid>

          <Divider sx={{ my: 4 }} />
          <Typography variant="caption" color="text.secondary">
            Thank you for choosing {settings.businessName} for your Naduvu Machine service. This is a
            computer-generated invoice and does not require a signature.
          </Typography>
        </Box>
      </Paper>
      </Fade>

      <style>{`
        @page { size: A4; margin: 14mm; }
        @media print {
          .no-print { display: none !important; }
          body * { visibility: hidden; }
          #invoice-sheet, #invoice-sheet * { visibility: visible; }
          #invoice-sheet {
            position: absolute; left: 0; top: 0; width: 100% !important;
            max-width: none !important; border: none !important; box-shadow: none !important;
            border-radius: 0 !important;
          }
        }
      `}</style>
    </Box>
  );
};

const SummaryRow = ({ label, value, bold, color }) => (
  <Stack direction="row" justifyContent="space-between">
    <Typography variant="body2" color="text.secondary">{label}</Typography>
    <Typography
      variant={bold ? 'h6' : 'body2'}
      color={color || 'text.primary'}
      sx={{ fontWeight: bold ? 700 : 500 }}
    >
      {value}
    </Typography>
  </Stack>
);

export default Invoice;
