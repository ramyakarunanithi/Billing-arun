import { Grid, Stack, Typography, Chip, Box, Table, TableHead, TableBody, TableRow, TableCell, Button, Grow, Fade, useTheme } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import GrassRoundedIcon from '@mui/icons-material/GrassRounded';
import PaidRoundedIcon from '@mui/icons-material/PaidRounded';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import PersonAddAlt1RoundedIcon from '@mui/icons-material/PersonAddAlt1Rounded';
import AssessmentRoundedIcon from '@mui/icons-material/AssessmentRounded';
import { AreaChart, Area, XAxis, YAxis, Tooltip as ReTooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import dayjs from 'dayjs';
import { useApp } from '../context/AppContext';
import GlassCard from '../components/common/GlassCard';
import StatCard from '../components/common/StatCard';
import { formatCurrency, formatAcres } from '../utils/calculations';
import { accents, heroGradient } from '../theme';

const greeting = () => {
  const h = dayjs().hour();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

const Dashboard = () => {
  const { stats, bills, settings } = useApp();
  const navigate = useNavigate();
  const theme = useTheme();

  const chartData = Array.from({ length: 14 }).map((_, i) => {
    const day = dayjs().subtract(13 - i, 'day');
    const dayBills = bills.filter((b) => dayjs(b.billDate).isSame(day, 'day'));
    return {
      date: day.format('DD MMM'),
      revenue: dayBills.reduce((s, b) => s + (b.grandTotal || 0), 0),
    };
  });

  return (
    <Box>
      {/* ---------------- Hero welcome banner ---------------- */}
      <Fade in timeout={350}>
        <Box
          sx={{
            position: 'relative',
            overflow: 'hidden',
            borderRadius: 4,
            background: heroGradient,
            color: '#fff',
            px: { xs: 3, sm: 5 },
            py: { xs: 4, sm: 5 },
            mb: 3.5,
            boxShadow: (t) => t.customShadows?.cardHover,
          }}
        >
          {/* decorative paddy-row pattern */}
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              opacity: 0.14,
              backgroundImage:
                'repeating-linear-gradient(115deg, rgba(255,255,255,0.6) 0px, rgba(255,255,255,0.6) 1.5px, transparent 1.5px, transparent 34px)',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              right: -60,
              top: -60,
              width: 260,
              height: 260,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(198,145,46,0.35), transparent 70%)',
            }}
          />
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', md: 'center' }}
            spacing={2.5}
            sx={{ position: 'relative' }}
          >
            <Box>
              <Typography variant="overline" sx={{ opacity: 0.8, letterSpacing: '0.14em' }}>
                {dayjs().format('dddd, DD MMMM YYYY')}
              </Typography>
              <Typography variant="h3" sx={{ color: '#fff', mt: 0.5 }}>
                {greeting()}, {settings.businessName?.split(' ')[0] || 'there'} 🌾
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.82, mt: 0.75, maxWidth: 480 }}>
                You've billed {formatCurrency(stats.revenue)} across {stats.totalBills} jobs so far.
                {stats.outstanding > 0 ? ` ${formatCurrency(stats.outstanding)} is still outstanding.` : ' Everything is fully settled — nice work.'}
              </Typography>
            </Box>
            <Stack direction={{ xs: 'row' }} spacing={1.5}>
              <Button
                variant="contained"
                size="large"
                startIcon={<ReceiptLongRoundedIcon />}
                onClick={() => navigate('/billing')}
                sx={{
                  bgcolor: 'secondary.main',
                  color: '#1B2420',
                  '&:hover': { bgcolor: '#D9A83C' },
                }}
              >
                New Bill
              </Button>
              <Button
                variant="outlined"
                size="large"
                startIcon={<PersonAddAlt1RoundedIcon />}
                onClick={() => navigate('/customers')}
                sx={{ borderColor: 'rgba(255,255,255,0.5)', color: '#fff', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.08)' } }}
              >
                Add Customer
              </Button>
            </Stack>
          </Stack>
        </Box>
      </Fade>

      {/* ---------------- Color-coded KPI cards ---------------- */}
      <Grid container spacing={2.5}>
        {[
          { label: 'Total Customers', value: stats.totalCustomers, icon: <GroupsRoundedIcon />, accent: accents.sky },
          { label: 'Total Bills', value: stats.totalBills, icon: <ReceiptLongRoundedIcon />, accent: accents.plum },
          { label: 'Total Acres', value: formatAcres(stats.totalAcres), icon: <GrassRoundedIcon />, accent: accents.emerald },
          {
            label: 'Revenue',
            value: formatCurrency(stats.revenue),
            icon: <PaidRoundedIcon />,
            accent: accents.gold,
            trend: stats.outstanding > 0 ? `${formatCurrency(stats.outstanding)} outstanding` : 'All settled up',
            trendUp: stats.outstanding === 0,
          },
        ].map((card, i) => (
          <Grid item xs={12} sm={6} lg={3} key={card.label}>
            <Grow in timeout={350 + i * 120}>
              <Box sx={{ height: '100%' }}>
                <StatCard {...card} />
              </Box>
            </Grow>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
        <Grid item xs={12} lg={7}>
          <Fade in timeout={500}>
            <GlassCard sx={{ height: '100%' }}>
              <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mb: 2 }}>
                <Box
                  sx={{
                    width: 34, height: 34, borderRadius: '10px', display: 'grid', placeItems: 'center',
                    bgcolor: (t) => (t.palette.mode === 'dark' ? 'rgba(31,174,124,0.18)' : 'rgba(21,122,86,0.10)'),
                    color: 'primary.main',
                  }}
                >
                  <AssessmentRoundedIcon fontSize="small" />
                </Box>
                <Typography variant="h6">Revenue — last 14 days</Typography>
              </Stack>
              <Box sx={{ width: '100%', height: 260 }}>
                <ResponsiveContainer>
                  <AreaChart data={chartData} margin={{ left: -20, right: 10 }}>
                    <defs>
                      <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.55} />
                        <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={2} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <ReTooltip formatter={(v) => formatCurrency(v)} />
                    <Area type="monotone" dataKey="revenue" stroke={theme.palette.primary.main} strokeWidth={2.5} fill="url(#rev)" />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </GlassCard>
          </Fade>
        </Grid>

        <Grid item xs={12} lg={5}>
          <Fade in timeout={650}>
            <GlassCard sx={{ height: '100%' }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                <Typography variant="h6">Recent Bills</Typography>
                <Button size="small" onClick={() => navigate('/billing')}>View all</Button>
              </Stack>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Customer</TableCell>
                    <TableCell align="right">Amount</TableCell>
                    <TableCell align="right">Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {stats.recentBills.map((b) => (
                    <TableRow
                      key={b.id}
                      hover
                      sx={{ cursor: 'pointer' }}
                      onClick={() => navigate(`/invoice/${b.id}`)}
                    >
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>{b.customerName}</Typography>
                        <Typography variant="caption" color="text.secondary">{dayjs(b.billDate).format('DD MMM YYYY')}</Typography>
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>{formatCurrency(b.grandTotal)}</TableCell>
                      <TableCell align="right">
                        <Chip
                          size="small"
                          label={b.balance > 0 ? 'Due' : 'Paid'}
                          color={b.balance > 0 ? 'warning' : 'success'}
                          variant="outlined"
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                  {stats.recentBills.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={3}>
                        <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
                          No bills yet. Create your first bill to see it here.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </GlassCard>
          </Fade>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
