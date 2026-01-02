import React, { useState } from 'react';
import { 
  Box, 
  Typography, 
  TextField, 
  Button, 
  Paper,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  IconButton,
  InputAdornment,
  Grid
} from '@mui/material';
import { 
  ContentCopy as CopyIcon, 
  ArrowBack as BackIcon,
  Warning as WarningIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { clientsApi } from '../api/services';
import { useSnackbar } from 'notistack';

const CreateClient = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  
  const [formData, setFormData] = useState({
    name: '',
    notes: '',
    storageLimit: '',
    status: 'Active'
  });

  const [successData, setSuccessData] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const createMutation = useMutation({
    mutationFn: clientsApi.create,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      setSuccessData(data);
      setModalOpen(true);
      enqueueSnackbar('Client created successfully', { variant: 'success' });
    },
    onError: () => {
      enqueueSnackbar('Failed to create client', { variant: 'error' });
    }
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const handleCopyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    enqueueSnackbar(`${label} copied to clipboard`, { variant: 'info', autoHideDuration: 2000 });
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    navigate('/clients');
  };

  return (
    <Box maxWidth="md">
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/clients')} sx={{ mr: 2 }}>
          <BackIcon />
        </IconButton>
        <Typography variant="h4">Create New Client</Typography>
      </Box>

      <Paper sx={{ p: { xs: 2, md: 4 } }}>
        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12 }}>
              <TextField
                required
                fullWidth
                label="Client Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Storage Limit (GB)"
                name="storageLimit"
                type="number"
                value={formData.storageLimit}
                onChange={handleChange}
                helperText="Leave blank for no limit"
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                select
                fullWidth
                label="Status"
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Disabled">Disabled</MenuItem>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Button 
                type="submit" 
                variant="contained" 
                size="large"
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? 'Creating...' : 'Create Client & Provision S3'}
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Paper>

      {/* Sensitive Data Modal */}
      <Dialog open={modalOpen} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: 'warning.light', display: 'flex', alignItems: 'center' }}>
          <WarningIcon sx={{ mr: 1 }} /> Important: Save S3 Credentials
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <Alert severity="warning" sx={{ mb: 3 }}>
            The secret access key will NOT be shown again. Please copy these details now.
            <br /><br />
            <strong>Backup:</strong> A text file containing these credentials has also been saved to the server's <code>secrets/</code> directory.
          </Alert>
          
          <Grid container spacing={2}>
            {[
              { label: 'Bucket Name', key: 'bucketName' },
              { label: 'Region', key: 'region' },
              { label: 'Prefix', key: 'prefix' },
              { label: 'Access Key ID', key: 'accessKeyId' },
              { label: 'Secret Access Key', key: 'secretAccessKey' },
            ].map((item) => (
              <Grid size={{ xs: 12 }} key={item.key}>
                <TextField
                  fullWidth
                  label={item.label}
                  value={successData?.s3Config?.[item.key] || 'N/A'}
                  InputProps={{
                    readOnly: true,
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => handleCopyToClipboard(successData?.s3Config?.[item.key], item.label)}>
                          <CopyIcon />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button variant="contained" onClick={handleCloseModal}>
            I have saved the credentials
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CreateClient;
