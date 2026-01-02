import React, { useState } from 'react';
import { 
  Box, 
  Typography, 
  Button, 
  Paper, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  TablePagination,
  IconButton,
  TextField,
  InputAdornment,
  Chip,
  Tooltip
} from '@mui/material';
import { 
  Add as AddIcon, 
  Visibility as ViewIcon, 
  Block as DisableIcon, 
  Delete as DeleteIcon,
  Search as SearchIcon,
  Storage as StorageIcon,
  ContentCopy as CopyIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientsApi } from '../api/services';
import { useSnackbar } from 'notistack';
import ConfirmDialog from '../components/shared/ConfirmDialog';

const ClientsList = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, id: null });

  const { data: clients, isLoading } = useQuery({
    queryKey: ['clients'],
    queryFn: clientsApi.list,
  });

  const deleteMutation = useMutation({
    mutationFn: clientsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      enqueueSnackbar('Client deleted successfully', { variant: 'success' });
      setDeleteConfirm({ open: false, id: null });
    },
    onError: () => {
      enqueueSnackbar('Failed to delete client', { variant: 'error' });
    }
  });

  const handleChangePage = (event, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const filteredClients = (clients || []).filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.id.toLowerCase().includes(search.toLowerCase())
  );

  const paginatedClients = filteredClients.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const handleDeleteClick = (id) => {
    setDeleteConfirm({ open: true, id });
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    enqueueSnackbar('ID copied to clipboard', { variant: 'info', autoHideDuration: 2000 });
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, mb: 3, gap: 2 }}>
        <Typography variant="h4">Clients</Typography>
        <Button 
          variant="contained" 
          startIcon={<AddIcon />} 
          onClick={() => navigate('/clients/create')}
          fullWidth={false}
          sx={{ width: { xs: '100%', sm: 'auto' } }}
        >
          Create Client
        </Button>
      </Box>
      <Paper sx={{ mb: 3, p: 2 }}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search by name or ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
        />
      </Paper>

      <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
        <Table sx={{ minWidth: { xs: 300, sm: 650 } }}>
          <TableHead>
            <TableRow>
              <TableCell>Client Name</TableCell>
              <TableCell>Client ID</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Storage Used (GB)</TableCell>
              <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>Created At</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={6} align="center">Loading...</TableCell></TableRow>
            ) : paginatedClients.length === 0 ? (
              <TableRow><TableCell colSpan={6} align="center">No clients found</TableCell></TableRow>
            ) : paginatedClients.map((client) => (
              <TableRow key={client.id} hover>
                <TableCell fontWeight="medium">{client.name}</TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ display: { xs: 'none', md: 'block' }, mr: 1, fontFamily: 'monospace' }}>
                      {client.id}
                    </Typography>
                    <Tooltip title="Copy ID">
                      <IconButton size="small" onClick={() => handleCopy(client.id)}>
                         <CopyIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip 
                    label={client.status} 
                    color={client.status === 'Active' ? 'success' : 'default'} 
                    size="small" 
                  />
                </TableCell>
                <TableCell align="right">{client.storageUsed?.toFixed(2) || '0.00'}</TableCell>
                <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>{new Date(client.createdAt).toLocaleDateString()}</TableCell>
                <TableCell align="center">
                  <Tooltip title="View Details">
                    <IconButton size="small" onClick={() => navigate(`/clients/${client.id}`)}>
                      <ViewIcon color="primary" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="S3 Browser">
                    <IconButton size="small" onClick={() => navigate(`/clients/${client.id}/storage`)}>
                      <StorageIcon color="secondary" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete Client">
                    <IconButton size="small" onClick={() => handleDeleteClick(client.id)}>
                      <DeleteIcon color="error" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredClients.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>

      <ConfirmDialog
        open={deleteConfirm.open}
        title="Delete Client"
        content="Are you sure? This will delete ALL S3 data and keys forever. This action cannot be undone."
        onConfirm={() => deleteMutation.mutate(deleteConfirm.id)}
        onCancel={() => setDeleteConfirm({ open: false, id: null })}
        loading={deleteMutation.isPending}
      />
    </Box>
  );
};

export default ClientsList;
