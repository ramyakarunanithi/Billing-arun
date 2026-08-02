import { useMemo, useState } from 'react';
import {
  Box, Grid, Typography, Tabs, Tab, Table, TableHead, TableBody, TableRow, TableCell,
  TextField, MenuItem, Stack
} from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, Tooltip as ReTooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import dayjs from 'dayjs';
import { useApp } from '../context/AppContext';
import GlassCard from '../components/common/GlassCard';
import PageHeader from '../components/common/PageHeader';
import { formatCurrency, formatAcres } from '../utils/calculations';

const Reports = () => {
  const { bills, customers } = useApp();
  const [tab, setTab] = useState(0);
  const [selectedCustomer, setSelectedCustomer] = useState('all');

  const dailyData = useMemo(() => {
    return Array.from({ length: 14 }).map((_, i) => {
      const day = dayjs().subtract(13 - i, 'day');
      const dayBills = bills.filter((b) => dayjs(b.billDate).isSame(day, 'day'));
      return {
        label: day.format('DD MMM'),
        revenue: dayBills.reduce((s, b) => s + b.grandTotal, 0),
        acres: dayBills.reduce((s, b) => s + b.acres, 0),
      };
    });
  }, [bills]);

  const monthlyData = useMemo(() => {
    return Array.from({ length: 6 }).map((_, i) => {
      const month = dayjs().subtract(5 - i, 'month');
      const monthBills = bills.filter((b) => dayjs(b.billDate).isSame(month, 'month'));
      return {
        label: month.format('MMM YY'),
        revenue: monthBills.reduce((s, b) => s + b.grandTotal, 0),
        acres: monthBills.reduce((s, b) => s + b.acres, 0),
      };
    });
  }, [bills]);

  const customerHistory = useMemo(() => {
    const filteredBills = selectedCustomer === 'all' ? bills : bills.filter((b) => b.customerId === selectedCustomer);
    return [...filteredBills].sort((a, b) => new Date(b.billDate) - new Date(a.billDate));
  }, [bills, selectedCustomer]);

  const totalAcres = bills.reduce((s, b) => s + b.acres, 0);
  const acresByMachine = useMemo(() => {
    const map = {};
    bills.forEach((b) => {
      map[b.machineType] = (map[b.machineType] || 0) + b.acres;
    });
    return Object.entries(map).map(([machine, acres]) => ({ machine, acres }));
  }, [bills]);

  return (
    <Box>
      <PageHeader title="Reports" subtitle="Revenue trends, customer history, and total acreage worked." />

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }} variant="scrollable" scrollButtons="auto">
        <Tab label="Daily Revenue" />
        <Tab label="Monthly Revenue" />
        <Tab label="Customer History" />
        <Tab label="Total Acres Worked" />
      </Tabs>

      {tab === 0 && (
        <GlassCard>
          <Typography variant="h6" sx={{ mb: 2 }}>Daily Revenue — last 14 days</Typography>
          <Box sx={{ width: '100%', height: 320 }}>
            <ResponsiveContainer>
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <ReTooltip formatter={(v) => formatCurrency(v)} />
                <Bar dataKey="revenue" fill="#157A56" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </GlassCard>
      )}

      {tab === 1 && (
        <GlassCard>
          <Typography variant="h6" sx={{ mb: 2 }}>Monthly Revenue — last 6 months</Typography>
          <Box sx={{ width: '100%', height: 320 }}>
            <ResponsiveContainer>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <ReTooltip formatter={(v) => formatCurrency(v)} />
                <Bar dataKey="revenue" fill="#C6912E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </GlassCard>
      )}

      {tab === 2 && (
        <GlassCard sx={{ p: { xs: 1, sm: 2 } }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2, px: { xs: 1, sm: 0 } }}>
            <Typography variant="h6">Customer History</Typography>
            <TextField select size="small" label="Customer" value={selectedCustomer} onChange={(e) => setSelectedCustomer(e.target.value)} sx={{ minWidth: 220 }}>
              <MenuItem value="all">All Customers</MenuItem>
              {customers.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
            </TextField>
          </Stack>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Bill No.</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Date</TableCell>
                <TableCell align="right">Acres</TableCell>
                <TableCell align="right">Total</TableCell>
                <TableCell align="right">Balance</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {customerHistory.map((b) => (
                <TableRow key={b.id} hover>
                  <TableCell sx={{ fontFamily: '"JetBrains Mono", monospace' }}>{b.billNumber}</TableCell>
                  <TableCell>{b.customerName}</TableCell>
                  <TableCell>{dayjs(b.billDate).format('DD MMM YYYY')}</TableCell>
                  <TableCell align="right">{b.acres}</TableCell>
                  <TableCell align="right">{formatCurrency(b.grandTotal)}</TableCell>
                  <TableCell align="right">{formatCurrency(b.balance)}</TableCell>
                </TableRow>
              ))}
              {customerHistory.length === 0 && (
                <TableRow><TableCell colSpan={6}><Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>No records found.</Typography></TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </GlassCard>
      )}

      {tab === 3 && (
        <Grid container spacing={2.5}>
          <Grid item xs={12} md={4}>
            <GlassCard sx={{ height: '100%' }}>
              <Typography variant="overline" color="text.secondary">Total Acres Worked</Typography>
              <Typography variant="h3" sx={{ mt: 1 }}>{formatAcres(totalAcres)}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Across {bills.length} bills and {customers.length} customers.
              </Typography>
            </GlassCard>
          </Grid>
          <Grid item xs={12} md={8}>
            <GlassCard>
              <Typography variant="h6" sx={{ mb: 2 }}>Acres by Machine Type</Typography>
              <Box sx={{ width: '100%', height: 260 }}>
                <ResponsiveContainer>
                  <BarChart data={acresByMachine} layout="vertical" margin={{ left: 40 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11 }} />
                    <YAxis type="category" dataKey="machine" tick={{ fontSize: 11 }} width={160} />
                    <ReTooltip formatter={(v) => formatAcres(v)} />
                    <Bar dataKey="acres" fill="#1FAE7C" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </GlassCard>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default Reports;
