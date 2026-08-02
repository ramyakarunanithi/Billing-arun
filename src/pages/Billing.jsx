import { useMemo, useState } from 'react';
import {
  Box, Grid, TextField, MenuItem, Button, Stack, Typography, Divider, Autocomplete,
  Table, TableHead, TableBody, TableRow, TableCell, IconButton, Chip, Tooltip, alpha, useTheme
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import dayjs from 'dayjs';
import { useLocation, useNavigate } from 'react-router-dom';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import AgricultureRoundedIcon from '@mui/icons-material/AgricultureRounded';
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded';
import ReceiptRoundedIcon from '@mui/icons-material/ReceiptRounded';
import { useApp } from '../context/AppContext';
import GlassCard from '../components/common/GlassCard';
import PageHeader from '../components/common/PageHeader';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { computeBillTotals, formatCurrency, toNumber } from '../utils/calculations';

const MACHINE_TYPES = ['Naduvu Machine - 4 Row', 'Naduvu Machine - 6 Row', 'Naduvu Machine - 8 Row', 'Naduvu Machine - Mat Type'];
const CROP_TYPES = ['Paddy', 'Nursery Paddy', 'Other'];

const schema = yup.object({
  customerName: yup.string().required('Customer name is required'),
  mobile: yup.string().required('Mobile number is required').matches(/^[6-9]\d{9}$/, 'Enter a valid 10-digit number'),
  village: yup.string().required('Village is required'),
  billDate: yup.string().required('Bill date is required'),
  machineType: yup.string().required('Select a machine type'),
  cropType: yup.string().required('Select a crop type'),
  acres: yup.number().typeError('Enter acres worked').positive('Must be greater than 0').required('Acres worked is required'),
  ratePerAcre: yup.number().typeError('Enter rate per acre').positive('Must be greater than 0').required('Rate per acre is required'),
  extraCharges: yup.number().typeError('Enter a number').min(0, 'Cannot be negative').default(0),
  discount: yup.number().typeError('Enter a number').min(0, 'Cannot be negative').default(0),
  advancePaid: yup.number().typeError('Enter a number').min(0, 'Cannot be negative').default(0),
});

// Small colored section heading used to visually separate the form into
// Customer / Work / Payment blocks — each with its own accent color so the
// long form reads in scannable chunks instead of one flat wall of fields.
const SectionHeading = ({ icon, label, color }) => (
  <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 2 }}>
    <Box
      sx={{
        width: 30,
        height: 30,
        borderRadius: '9px',
        display: 'grid',
        placeItems: 'center',
        color,
        bgcolor: (t) => alpha(color, t.palette.mode === 'dark' ? 0.18 : 0.12),
      }}
    >
      {icon}
    </Box>
    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{label}</Typography>
  </Stack>
);

const Billing = () => {
  const { customers, bills, settings, addBill, deleteBill, findOrCreateCustomer } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const dark = theme.palette.mode === 'dark';
  const preselected = location.state?.customer;
  const [deleteId, setDeleteId] = useState(null);

  const { register, control, handleSubmit, watch, reset, setValue, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      customerName: preselected?.name || '',
      mobile: preselected?.mobile || '',
      village: preselected?.village || '',
      billDate: dayjs().format('YYYY-MM-DD'),
      machineType: MACHINE_TYPES[2],
      cropType: 'Paddy',
      acres: '',
      ratePerAcre: settings.defaultRate || '',
      extraCharges: 0,
      discount: 0,
      advancePaid: 0,
    },
  });

  const watched = watch();
  const totals = useMemo(() => computeBillTotals(watched), [watched]);

  const handleCustomerPick = (customer) => {
    if (!customer) return;
    setValue('customerName', customer.name);
    setValue('mobile', customer.mobile);
    setValue('village', customer.village);
  };

  const onSubmit = (data) => {
    const customer = findOrCreateCustomer({ name: data.customerName, mobile: data.mobile, village: data.village });
    const payload = {
      ...data,
      acres: toNumber(data.acres),
      ratePerAcre: toNumber(data.ratePerAcre),
      extraCharges: toNumber(data.extraCharges),
      discount: toNumber(data.discount),
      advancePaid: toNumber(data.advancePaid),
      customerId: customer.id,
      customerName: data.customerName,
    };
    const bill = addBill(payload);
    reset({
      customerName: '', mobile: '', village: '', billDate: dayjs().format('YYYY-MM-DD'),
      machineType: MACHINE_TYPES[2], cropType: 'Paddy', acres: '', ratePerAcre: settings.defaultRate || '',
      extraCharges: 0, discount: 0, advancePaid: 0,
    });
    navigate(`/invoice/${bill.id}`);
  };

  const sortedBills = [...bills].sort((a, b) => new Date(b.billDate) - new Date(a.billDate));

  return (
    <Box>
      <PageHeader title="Billing" subtitle="Generate a new work bill and calculate totals automatically." />

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={7}>
          <GlassCard component="form" onSubmit={handleSubmit(onSubmit)} hoverLift={false}>
            {/* ---- Customer section --------------------------------- */}
            <SectionHeading icon={<PersonRoundedIcon fontSize="small" />} label="Customer Details" color={theme.palette.primary.main} />
            <Grid container spacing={2}>
              <Grid item xs={12} sm={7}>
                <Autocomplete
                  freeSolo
                  options={customers}
                  getOptionLabel={(o) => (typeof o === 'string' ? o : `${o.name} — ${o.mobile}`)}
                  onChange={(_, v) => typeof v === 'object' && handleCustomerPick(v)}
                  inputValue={watched.customerName}
                  onInputChange={(_, v) => setValue('customerName', v)}
                  renderInput={(params) => (
                    <TextField {...params} label="Customer Name" error={!!errors.customerName} helperText={errors.customerName?.message} />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={5}>
                <TextField fullWidth label="Mobile Number" {...register('mobile')} error={!!errors.mobile} helperText={errors.mobile?.message} />
              </Grid>
              <Grid item xs={12} sm={7}>
                <TextField fullWidth label="Village" {...register('village')} error={!!errors.village} helperText={errors.village?.message} />
              </Grid>
              <Grid item xs={12} sm={5}>
                <TextField fullWidth type="date" label="Bill Date" InputLabelProps={{ shrink: true }} {...register('billDate')} error={!!errors.billDate} helperText={errors.billDate?.message} />
              </Grid>
            </Grid>

            <Divider sx={{ my: 3.5 }} />

            {/* ---- Work section --------------------------------------- */}
            <SectionHeading icon={<AgricultureRoundedIcon fontSize="small" />} label="Work Details" color={theme.palette.success.main} />
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="machineType"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} select fullWidth label="Machine Type" error={!!errors.machineType} helperText={errors.machineType?.message}>
                      {MACHINE_TYPES.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
                    </TextField>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="cropType"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} select fullWidth label="Crop Type" error={!!errors.cropType} helperText={errors.cropType?.message}>
                      {CROP_TYPES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                    </TextField>
                  )}
                />
              </Grid>
              <Grid item xs={6} sm={6}>
                <TextField fullWidth type="number" label="Acres Worked" inputProps={{ step: 0.25 }} {...register('acres')} error={!!errors.acres} helperText={errors.acres?.message} />
              </Grid>
              <Grid item xs={6} sm={6}>
                <TextField fullWidth type="number" label="Rate / Acre (₹)" {...register('ratePerAcre')} error={!!errors.ratePerAcre} helperText={errors.ratePerAcre?.message} />
              </Grid>
            </Grid>

            <Divider sx={{ my: 3.5 }} />

            {/* ---- Payment section -------------------------------------- */}
            <SectionHeading icon={<PaymentsRoundedIcon fontSize="small" />} label="Charges & Payment" color={theme.palette.secondary.main} />
            <Grid container spacing={2}>
              <Grid item xs={6} sm={4}>
                <TextField fullWidth type="number" label="Extra Charges (₹)" {...register('extraCharges')} error={!!errors.extraCharges} helperText={errors.extraCharges?.message} />
              </Grid>
              <Grid item xs={6} sm={4}>
                <TextField fullWidth type="number" label="Discount (₹)" {...register('discount')} error={!!errors.discount} helperText={errors.discount?.message} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField fullWidth type="number" label="Advance Paid (₹)" {...register('advancePaid')} error={!!errors.advancePaid} helperText={errors.advancePaid?.message} />
              </Grid>
            </Grid>

            <Button type="submit" variant="contained" size="large" fullWidth sx={{ mt: 4, py: 1.35 }} startIcon={<ReceiptLongRoundedIcon />}>
              Generate Bill
            </Button>
          </GlassCard>
        </Grid>

        <Grid item xs={12} lg={5}>
          <GlassCard sx={{ position: 'sticky', top: 88, p: 0, overflow: 'hidden' }} hoverLift={false}>
            {/* Receipt-style header strip */}
            <Stack
              direction="row"
              spacing={1.25}
              alignItems="center"
              sx={{ bgcolor: 'primary.dark', color: '#fff', px: 3, py: 2 }}
            >
              <ReceiptRoundedIcon fontSize="small" />
              <Typography variant="overline" sx={{ opacity: 0.9 }}>Live Calculation</Typography>
            </Stack>

            <Box sx={{ px: 3, py: 3 }}>
              <Stack spacing={1.5}>
                <Row label="Subtotal (Acres × Rate)" value={formatCurrency(totals.subtotal)} />
                <Row label="Extra Charges" value={`+ ${formatCurrency(watched.extraCharges || 0)}`} muted />
                <Row label="Discount" value={`− ${formatCurrency(watched.discount || 0)}`} muted />

                <Divider sx={{ borderStyle: 'dashed' }} />

                <Box
                  sx={{
                    bgcolor: dark ? alpha(theme.palette.primary.light, 0.14) : alpha(theme.palette.primary.main, 0.08),
                    borderRadius: 1.5,
                    px: 1.5,
                    py: 1,
                    mx: -1.5,
                  }}
                >
                  <Row label="Grand Total" value={formatCurrency(totals.grandTotal)} bold color="primary.main" />
                </Box>

                <Row label="Advance Paid" value={`− ${formatCurrency(watched.advancePaid || 0)}`} muted />

                <Divider sx={{ borderStyle: 'dashed' }} />

                <Box
                  sx={{
                    bgcolor: totals.balance > 0
                      ? (dark ? alpha(theme.palette.secondary.main, 0.16) : alpha(theme.palette.secondary.main, 0.10))
                      : (dark ? alpha(theme.palette.success.main, 0.16) : alpha(theme.palette.success.main, 0.10)),
                    borderRadius: 1.5,
                    px: 1.5,
                    py: 1.25,
                    mx: -1.5,
                  }}
                >
                  <Row
                    label="Balance Due"
                    value={formatCurrency(totals.balance)}
                    bold
                    large
                    color={totals.balance > 0 ? 'secondary.main' : 'success.main'}
                  />
                </Box>
              </Stack>
            </Box>
          </GlassCard>
        </Grid>
      </Grid>

      <Typography variant="h6" sx={{ mt: 4, mb: 2 }}>All Bills</Typography>
      <GlassCard sx={{ p: { xs: 1, sm: 2 } }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Bill No.</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell>Date</TableCell>
              <TableCell align="right">Acres</TableCell>
              <TableCell align="right">Total</TableCell>
              <TableCell align="right">Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedBills.map((b) => (
              <TableRow key={b.id} hover>
                <TableCell sx={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '0.8rem' }}>{b.billNumber}</TableCell>
                <TableCell>
                  <Typography fontWeight={600}>{b.customerName}</Typography>
                  <Typography variant="caption" color="text.secondary">{b.village}</Typography>
                </TableCell>
                <TableCell>{dayjs(b.billDate).format('DD MMM YYYY')}</TableCell>
                <TableCell align="right">{b.acres}</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>{formatCurrency(b.grandTotal)}</TableCell>
                <TableCell align="right">
                  <Chip size="small" label={b.balance > 0 ? 'Due' : 'Paid'} color={b.balance > 0 ? 'warning' : 'success'} variant="outlined" />
                </TableCell>
                <TableCell align="right">
                  <Tooltip title="View Invoice">
                    <IconButton size="small" onClick={() => navigate(`/invoice/${b.id}`)}>
                      <VisibilityRoundedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton size="small" color="error" onClick={() => setDeleteId(b.id)}>
                      <DeleteRoundedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {sortedBills.length === 0 && (
              <TableRow>
                <TableCell colSpan={7}>
                  <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                    No bills yet. Fill the form above to create one.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </GlassCard>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete bill?"
        description="This will permanently remove the bill and its invoice."
        onClose={() => setDeleteId(null)}
        onConfirm={() => { deleteBill(deleteId); setDeleteId(null); }}
      />
    </Box>
  );
};

const Row = ({ label, value, bold, muted, color, large }) => (
  <Stack direction="row" justifyContent="space-between" alignItems="baseline">
    <Typography variant="body2" color="text.secondary">{label}</Typography>
    <Typography
      variant={large ? 'h5' : bold ? 'h6' : 'body2'}
      color={color || (muted ? 'text.secondary' : 'text.primary')}
      sx={{ fontWeight: bold ? 700 : 500, fontVariantNumeric: 'tabular-nums' }}
    >
      {value}
    </Typography>
  </Stack>
);

export default Billing;
