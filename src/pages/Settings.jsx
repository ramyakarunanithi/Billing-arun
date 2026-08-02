import { useState } from 'react';
import { Box, Grid, TextField, Button, Stack, Avatar, Typography } from '@mui/material';
import GrassRoundedIcon from '@mui/icons-material/GrassRounded';
import UploadRoundedIcon from '@mui/icons-material/UploadRounded';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useApp } from '../context/AppContext';
import GlassCard from '../components/common/GlassCard';
import PageHeader from '../components/common/PageHeader';

const schema = yup.object({
  businessName: yup.string().required('Business name is required'),
  address: yup.string().required('Address is required'),
  mobile: yup.string().required('Mobile number is required').matches(/^[6-9]\d{9}$/, 'Enter a valid 10-digit number'),
  defaultRate: yup.number().typeError('Enter a valid rate').positive('Must be greater than 0').required('Default rate is required'),
  upiId: yup
    .string()
    .transform((v) => (v ? v.trim() : v))
    .matches(/^[\w.\-]{2,}@[a-zA-Z][\w.\-]{2,}$/, { message: 'Enter a valid UPI ID, e.g. name@bank', excludeEmptyString: true }),
});

const Settings = () => {
  const { settings, updateSettings } = useApp();
  const [logoPreview, setLogoPreview] = useState(settings.logo);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: settings,
  });

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setLogoPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const onSubmit = (data) => {
    updateSettings({ ...data, logo: logoPreview || '' });
  };

  return (
    <Box>
      <PageHeader title="Settings" subtitle="Configure your business details used across bills and invoices." />

      <GlassCard component="form" onSubmit={handleSubmit(onSubmit)} sx={{ maxWidth: 640 }}>
        <Stack direction="row" spacing={2.5} alignItems="center" sx={{ mb: 3 }}>
          <Avatar src={logoPreview || undefined} sx={{ width: 72, height: 72, bgcolor: 'primary.main' }}>
            {!logoPreview && <GrassRoundedIcon fontSize="large" />}
          </Avatar>
          <Button component="label" variant="outlined" startIcon={<UploadRoundedIcon />}>
            Upload Logo
            <input type="file" accept="image/*" hidden onChange={handleLogoUpload} />
          </Button>
        </Stack>

        <Grid container spacing={2.25}>
          <Grid item xs={12}>
            <TextField fullWidth label="Business Name" {...register('businessName')} error={!!errors.businessName} helperText={errors.businessName?.message} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label="Address" multiline rows={2} {...register('address')} error={!!errors.address} helperText={errors.address?.message} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Mobile Number" {...register('mobile')} error={!!errors.mobile} helperText={errors.mobile?.message} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth type="number" label="Default Rate Per Acre (₹)" {...register('defaultRate')} error={!!errors.defaultRate} helperText={errors.defaultRate?.message} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="UPI ID (for Scan & Pay)"
              placeholder="yourname@okaxis"
              {...register('upiId')}
              error={!!errors.upiId}
              helperText={errors.upiId?.message || 'Shown as a QR code on invoices so customers can pay via Google Pay, PhonePe, etc.'}
            />
          </Grid>
        </Grid>

        <Button type="submit" variant="contained" size="large" startIcon={<SaveRoundedIcon />} sx={{ mt: 3 }}>
          Save Settings
        </Button>
      </GlassCard>

      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
        These details appear on every printed and downloaded invoice.
      </Typography>
    </Box>
  );
};

export default Settings;
