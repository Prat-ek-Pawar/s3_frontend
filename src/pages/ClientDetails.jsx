import React, { useState } from 'react';
import ConfirmDialog from '../components/shared/ConfirmDialog';
import { 
  Box, 
  Divider, 
  Button, 
  IconButton, 
  CircularProgress,
  LinearProgress,
  Tooltip,
  Card,
  CardContent,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  InputAdornment,
  Typography,
  Paper,
  Grid
} from '@mui/material';
import { 
  ArrowBack as BackIcon, 
  ContentCopy as CopyIcon, 
  Refresh as RefreshIcon,
  Storage as StorageIcon,
  VpnKey as KeyIcon,
  HelpOutline as HelpIcon,
  Warning as WarningIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientsApi, storageApi } from '../api/services';
import { useSnackbar } from 'notistack';

const ClientDetails = () => {
  const { clientId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();

  const { data: client, isLoading: isClientLoading } = useQuery({
    queryKey: ['client', clientId],
    queryFn: () => clientsApi.details(clientId),
  });

  const { data: usage, isLoading: isUsageLoading } = useQuery({
    queryKey: ['usage', clientId],
    queryFn: () => storageApi.usage(clientId),
  });

  const [newCredentials, setNewCredentials] = React.useState(null);
  const [modalOpen, setModalOpen] = React.useState(false);

  const rotateMutation = useMutation({
    mutationFn: () => clientsApi.rotateKey(clientId),
    onSuccess: (data) => {
      setNewCredentials(data);
      setModalOpen(true);
      queryClient.invalidateQueries({ queryKey: ['client', clientId] });
      enqueueSnackbar('Access keys rotated successfully', { variant: 'success' });
    },
    onError: () => {
      enqueueSnackbar('Failed to rotate keys', { variant: 'error' });
    }
  });

  const handleCloseModal = () => {
    setModalOpen(false);
    setNewCredentials(null);
  };

  const [isEditingStorage, setIsEditingStorage] = React.useState(false);
  const [newStorageLimit, setNewStorageLimit] = React.useState('');

  const updateMutation = useMutation({
    mutationFn: (data) => {
      // data contains { storageLimit: string_GB }
      // Convert to bytes string as per user request
      const bytes = Number(data.storageLimit) * 1024 * 1024 * 1024; 
      return clientsApi.updateLimit(clientId, bytes.toString());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['client', clientId] });
      setIsEditingStorage(false);
      enqueueSnackbar('Storage limit updated', { variant: 'success' });
    },
    onError: () => {
      enqueueSnackbar('Failed to update storage limit', { variant: 'error' });
    }
  });

  if (isClientLoading || isUsageLoading) return <CircularProgress />;

  const storageUsedGB = usage?.totalSizeBytes ? (usage.totalSizeBytes / (1024 ** 3)) : 0;
  const storageLimitGB = client?.storageLimit || 10; // Default 10GB for demo
  const usagePercent = Math.min((storageUsedGB / storageLimitGB) * 100, 100);

  const handleCopyConfig = () => {
    const config = {
      bucket: client?.s3Config?.bucketName,
      region: client?.s3Config?.region,
      prefix: client?.s3Config?.prefix,
      accessKey: client?.s3Config?.accessKeyId
    };
    navigator.clipboard.writeText(JSON.stringify(config, null, 2));
    enqueueSnackbar('Config copied as JSON', { variant: 'success' });
  };

  const handleCopyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    enqueueSnackbar(`${label} copied`, { variant: 'success', autoHideDuration: 2000 });
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/clients')} sx={{ mr: 2 }}>
          <BackIcon />
        </IconButton>
        <Typography variant="h4">{client?.name} - Details</Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Client Info */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>Client Information</Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" color="text.secondary">Client ID</Typography>
              <Typography variant="body1" gutterBottom>{client?.id}</Typography>
              
              <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 2 }}>Status</Typography>
              <Typography variant="body1" gutterBottom>{client?.status}</Typography>

              <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 2 }}>Created At</Typography>
              <Typography variant="body1" gutterBottom>{new Date(client?.createdAt).toLocaleString()}</Typography>

              <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 2 }}>Notes</Typography>
              <Typography variant="body1">{client?.notes || 'No notes available'}</Typography>
            </Box>
          </Paper>
        </Grid>

        {/* Storage Usage */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">Storage Usage</Typography>
              <IconButton size="small" onClick={() => queryClient.invalidateQueries({ queryKey: ['usage', clientId] })}>
                <RefreshIcon />
              </IconButton>
            </Box>
            
            <Box sx={{ mt: 4 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1, alignItems: 'center' }}>
                <Typography variant="body2">{storageUsedGB.toFixed(4)} GB used</Typography>
                
                {isEditingStorage ? (
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <TextField 
                      size="small"
                      type="number"
                      value={newStorageLimit}
                      onChange={(e) => setNewStorageLimit(e.target.value)}
                      sx={{ width: 100, mr: 1 }}
                      label="Limit (GB)"
                    />
                    <IconButton size="small" color="primary" onClick={() => updateMutation.mutate({ storageLimit: newStorageLimit })}>
                      <SaveIcon />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => setIsEditingStorage(false)}>
                      <CloseIcon />
                    </IconButton>
                  </Box>
                ) : (
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ mr: 1 }}>Limit: {storageLimitGB} GB</Typography>
                    <Tooltip title="Edit Storage Limit">
                      <IconButton size="small" onClick={() => { setNewStorageLimit(storageLimitGB); setIsEditingStorage(true); }}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                )}
              </Box>
              <LinearProgress 
                variant="determinate" 
                value={usagePercent} 
                sx={{ height: 10, borderRadius: 5 }}
                color={usagePercent > 90 ? 'error' : usagePercent > 70 ? 'warning' : 'primary'}
              />
              <Typography variant="caption" sx={{ mt: 1, display: 'block' }}>
                Files Count: {usage?.fileCount || 0}
              </Typography>
            </Box>

            <Button 
              variant="outlined" 
              startIcon={<StorageIcon />} 
              fullWidth 
              sx={{ mt: 4 }}
              onClick={() => navigate(`/clients/${clientId}/storage`)}
            >
              Browse Storage
            </Button>
          </Paper>
        </Grid>

        {/* S3 Configuration */}
        <Grid size={{ xs: 12 }}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, mb: 2, gap: 2 }}>
              <Typography variant="h6">S3 Configuration</Typography>
              <Box sx={{ display: 'flex', gap: 1, width: { xs: '100%', sm: 'auto' }, flexWrap: 'wrap' }}>
                <Button 
                  startIcon={<CopyIcon />} 
                  onClick={handleCopyConfig}
                  sx={{ flex: { xs: 1, sm: 'initial' } }}
                >
                  Copy JSON
                </Button>
                <Button 
                  color="warning" 
                  startIcon={<KeyIcon />}
                  onClick={() => rotateMutation.mutate()}
                  sx={{ flex: { xs: 1, sm: 'initial' } }}
                >
                  Rotate Keys
                </Button>
              </Box>
            </Box>
            <Divider sx={{ mb: 2 }} />
            <Grid container spacing={2}>
              {[
                { label: 'Bucket Name', value: client?.s3Config?.bucketName },
                { label: 'Region', value: client?.s3Config?.region },
                { label: 'Prefix', value: client?.s3Config?.prefix },
                { label: 'Access Key ID', value: client?.s3Config?.accessKeyId },
                { label: 'Secret Access Key', value: '******** (Masked)' },
              ].map((item) => (
                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={item.label}>
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>{item.label}</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Typography variant="body2" sx={{ fontFamily: 'monospace', mr: 1, fontWeight: 500 }}>
                        {item.value || 'N/A'}
                      </Typography>
                      {item.value && !item.value.includes('(Masked)') && (
                        <IconButton size="small" onClick={() => handleCopyToClipboard(item.value, item.label)}>
                          <CopyIcon fontSize="small"  />
                        </IconButton>
                      )}
                      {item.value && item.value.includes('(Masked)') && (
                        <Tooltip title="For security, the Secret Access Key is never returned by the server after creation. If lost, you must rotate keys to generate a new one.">
                          <IconButton size="small" color="warning">
                            <HelpIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>
      </Grid>

      {/* Key Rotation Success Modal */}
      <Dialog open={modalOpen} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: 'warning.light', display: 'flex', alignItems: 'center' }}>
          <WarningIcon sx={{ mr: 1 }} /> New Credentials Generated
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <Alert severity="warning" sx={{ mb: 3 }}>
            These keys will NOT be shown again. Please update your client configuration immediately.
            <br /><br />
            <strong>Backup:</strong> A text file containing these credentials has also been saved to the server's <code>secrets/</code> directory.
          </Alert>
          
          <Grid container spacing={2}>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="New Access Key ID"
                value={newCredentials?.accessKeyId || ''}
                InputProps={{
                  readOnly: true,
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => handleCopyToClipboard(newCredentials?.accessKeyId, 'Access Key')}>
                        <CopyIcon />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="New Secret Access Key"
                value={newCredentials?.secretAccessKey || ''}
                InputProps={{
                  readOnly: true,
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => handleCopyToClipboard(newCredentials?.secretAccessKey, 'Secret Key')}>
                        <CopyIcon />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button variant="contained" onClick={handleCloseModal}>
            I have saved the new credentials
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ClientDetails;
