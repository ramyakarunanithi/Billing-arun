import { useMemo, useState } from 'react';
import {
  Box, Button, TextField, InputAdornment, Table, TableHead, TableBody, TableRow, TableCell,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Stack, Avatar, Typography, Tooltip
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import GlassCard from '../components/common/GlassCard';
import PageHeader from '../components/common/PageHeader';
import ConfirmDialog from '../components/common/ConfirmDialog';

const schema = yup.object({
  name: yup.string().required('Customer name is required'),
  mobile: yup
    .string()
    .required('Mobile number is required')
    .matches(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  village: yup.string().required('Village is required'),
});

const CustomerForm = ({ open, onClose, initial, onSubmit }) => {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: initial || { name: '', mobile: '', village: '' },
    values: initial || { name: '', mobile: '', village: '' },
  });

  const submit = (data) => {
    onSubmit(data);
    reset();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{initial ? 'Edit Customer' : 'Add Customer'}</DialogTitle>
      <form onSubmit={handleSubmit(submit)}>
        <DialogContent>
          <Stack spacing={2.25} sx={{ mt: 0.5 }}>
            <TextField
              label="Customer Name"
              fullWidth
              {...register('name')}
              error={!!errors.name}
              helperText={errors.name?.message}
            />
            <TextField
              label="Mobile Number"
              fullWidth
              {...register('mobile')}
              error={!!errors.mobile}
              helperText={errors.mobile?.message}
            />
            <TextField
              label="Village"
              fullWidth
              {...register('village')}
              error={!!errors.village}
              helperText={errors.village?.message}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} color="inherit">Cancel</Button>
          <Button type="submit" variant="contained">{initial ? 'Save Changes' : 'Add Customer'}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('');

const Customers = () => {
  const { customers, bills, addCustomer, updateCustomer, deleteCustomer } = useApp();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) => c.name.toLowerCase().includes(q) || c.mobile.includes(q) || c.village.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const billCount = (customerId) => bills.filter((b) => b.customerId === customerId).length;

  const handleSubmit = (data) => {
    if (editing) updateCustomer(editing.id, data);
    else addCustomer(data);
    setFormOpen(false);
    setEditing(null);
  };

  return (
    <Box>
      <PageHeader
        title="Customers"
        subtitle="Manage the farmers you work with — search, edit, or add new records."
        action={
          <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => { setEditing(null); setFormOpen(true); }}>
            Add Customer
          </Button>
        }
      />

      <GlassCard sx={{ mb: 2.5 }}>
        <TextField
          fullWidth
          placeholder="Search by name, mobile, or village..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{ startAdornment: (<InputAdornment position="start"><SearchRoundedIcon /></InputAdornment>) }}
        />
      </GlassCard>

      <GlassCard sx={{ p: { xs: 1, sm: 2 } }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Customer</TableCell>
              <TableCell>Mobile</TableCell>
              <TableCell>Village</TableCell>
              <TableCell align="center">Bills</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((c) => (
              <TableRow key={c.id} hover>
                <TableCell>
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Avatar sx={{ bgcolor: 'primary.main', fontSize: 14 }}>{initials(c.name)}</Avatar>
                    <Typography fontWeight={600}>{c.name}</Typography>
                  </Stack>
                </TableCell>
                <TableCell>{c.mobile}</TableCell>
                <TableCell>{c.village}</TableCell>
                <TableCell align="center">{billCount(c.id)}</TableCell>
                <TableCell align="right">
                  <Tooltip title="New bill for this customer">
                    <IconButton size="small" onClick={() => navigate('/billing', { state: { customer: c } })}>
                      <ReceiptLongRoundedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Edit">
                    <IconButton size="small" onClick={() => { setEditing(c); setFormOpen(true); }}>
                      <EditRoundedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton size="small" color="error" onClick={() => setDeleteId(c.id)}>
                      <DeleteRoundedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={5}>
                  <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                    No customers found.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </GlassCard>

      <CustomerForm
        open={formOpen}
        initial={editing}
        onClose={() => { setFormOpen(false); setEditing(null); }}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={!!deleteId}
        title="Delete customer?"
        description="This removes the customer record. Existing bills for this customer will be kept."
        onClose={() => setDeleteId(null)}
        onConfirm={() => { deleteCustomer(deleteId); setDeleteId(null); }}
      />
    </Box>
  );
};

export default Customers;
