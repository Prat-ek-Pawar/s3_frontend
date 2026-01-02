import React from 'react';
import { 
  Paper, 
  Typography, 
  Box, 
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemText,
  Grid,
  LinearProgress
} from '@mui/material';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { useQuery } from '@tanstack/react-query';
import { clientsApi } from '../api/services';
import { useTheme } from '@mui/material/styles';

const Dashboard = () => {
  const { data: serverClients, isLoading, isError } = useQuery({
    queryKey: ['clients'],
    queryFn: clientsApi.list,
  });

  const theme = useTheme();
  const clients = Array.isArray(serverClients) ? serverClients : [];

  if (isLoading) return <CircularProgress />;

  const totalClients = clients.length;
  const totalStorage = clients.reduce((acc, client) => acc + (Number(client.storageUsed) || 0), 0);
  
  const topClients = [...clients]
    .sort((a, b) => (Number(b.storageUsed) || 0) - (Number(a.storageUsed) || 0))
    .slice(0, 5);

  const chartData = clients.map(c => ({
    name: c.name || 'Unknown',
    storage: Number(c.storageUsed) || 0
  }));

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Dashboard Overview</Typography>
      
      {isError && (
        <Alert severity="info" sx={{ mb: 3 }}>
          System is running in offline/demo mode (API connection failed).
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Stat Cards */}
        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <Paper sx={{ p: 3, display: 'flex', flexDirection: 'column', height: 160, justifyContent: 'space-between' }}>
            <Box>
              <Typography variant="overline" color="text.secondary">Total Clients</Typography>
              <Typography variant="h3" sx={{ fontWeight: 600 }}>{totalClients}</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
               {/* Micro-indicator */}
               <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'success.main' }} />
               <Typography variant="caption" color="text.secondary">Active</Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <Paper sx={{ p: 3, display: 'flex', flexDirection: 'column', height: 160, justifyContent: 'space-between' }}>
            <Box>
              <Typography variant="overline" color="text.secondary">Total Storage Used</Typography>
              <Typography variant="h3" sx={{ fontWeight: 600 }}>{totalStorage.toFixed(2)} <span style={{fontSize: '1rem'}}>GB</span></Typography>
            </Box>
            <LinearProgress variant="determinate" value={Math.min( (totalStorage / 100) * 100, 100)} sx={{ height: 6, borderRadius: 3, bgcolor: 'action.hover' }} />
          </Paper>
        </Grid>

        {/* Dashboard Charts */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Paper sx={{ p: 3, height: 420 }}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="h6">Storage Usage</Typography>
              <Typography variant="body2" color="text.secondary">Storage consumption per client (GB)</Typography>
            </Box>
            <Box sx={{ width: '100%', height: 320 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#86868B', fontSize: 12 }} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#86868B', fontSize: 12 }} 
                  />
                  <Tooltip 
                    cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                    contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0px 4px 20px rgba(0,0,0,0.1)' }}
                  />
                  <Bar 
                    dataKey="storage" 
                    fill={theme.palette.mode === 'dark' ? theme.palette.primary.main : theme.palette.primary.dark} 
                    radius={[6, 6, 0, 0]}
                    barSize={40}
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index % 2 === 0 ? theme.palette.primary.main : theme.palette.primary.light} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Paper sx={{ p: 3, height: 420 }}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="h6">Distribution</Typography>
              <Typography variant="body2" color="text.secondary">Top 5 Clients by Volume</Typography>
            </Box>
            <Box sx={{ width: '100%', height: 320 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={topClients}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="storageUsed"
                    nameKey="name"
                  >
                    {topClients.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={[theme.palette.primary.main, theme.palette.primary.light, theme.palette.secondary.main, '#10B981', '#6366F1'][index % 5]} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0px 4px 20px rgba(0,0,0,0.1)', backgroundColor: theme.palette.background.paper, color: theme.palette.text.primary }} />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    iconType="circle"
                    formatter={(value) => <span style={{ color: theme.palette.text.secondary, fontSize: '12px' }}>{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
