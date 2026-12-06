
import React, { useEffect, useState } from 'react';
import {
  Alert, Box, Button, Card, CardContent, Chip, CircularProgress,
  Dialog, DialogActions, DialogContent, DialogTitle, FormControl,
  Grid, InputLabel, MenuItem, Select, Stack, TextField, Typography,
} from '@mui/material';
import { Add, Delete, Edit, ArrowBack, CloudUpload } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

type Purpose = 'DEPOSIT' | 'WITHDRAWAL';
type MethodType = 'BANK' | 'CRYPTO' | 'CARD' | 'MOBILE_MONEY' | 'OTHER';

interface PaymentMethod {
  id: number;
  name: string;
  type: string;
  purpose: Purpose;
  details: string;
  accountName: string;
  accountNumber: string;
  bankName: string;
  walletAddress: string;
  instructions: string;
  logoUrl: string;
  qrCodeUrl: string;
  cryptoSymbol: string;
  network: string;
  status: string;
}

interface PaymentMethodForm {
  name: string;
  type: MethodType;
  purpose: Purpose;
  details: string;
  accountName: string;
  accountNumber: string;
  bankName: string;
  walletAddress: string;
  instructions: string;
  logoUrl: string;
  qrCodeUrl: string;
  cryptoSymbol: string;
  network: string;
  status: 'ACTIVE' | 'INACTIVE';
}

const emptyForm = (): PaymentMethodForm => ({
  name: '',
  type: 'BANK',
  purpose: 'DEPOSIT',
  details: '',
  accountName: '',
  accountNumber: '',
  bankName: '',
  walletAddress: '',
  instructions: '',
  logoUrl: '',
  qrCodeUrl: '',
  cryptoSymbol: '',
  network: '',
  status: 'ACTIVE',
});

const API_BASE_URL = process.env.REACT_APP_API_URL || '';
const api = axios.create({ baseURL: API_BASE_URL });

const AdminPaymentMethods: React.FC = () => {
  const navigate = useNavigate();

  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<'logo' | 'qr' | ''>('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMethod, setEditingMethod] = useState<PaymentMethod | null>(null);
  const [form, setForm] = useState<PaymentMethodForm>(emptyForm());

  const getToken = () =>
    localStorage.getItem('adminToken') ||
    localStorage.getItem('accessToken') ||
    localStorage.getItem('token') ||
    '';

  const getConfig = () => ({
    headers: {
      Authorization: getToken() ? `Bearer ${getToken()}` : '',
    },
  });

  const loadPaymentMethods = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get(
        '/api/admin/payment-methods',
        getConfig()
      );

      setPaymentMethods(response.data?.paymentMethods || []);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        'Failed to load payment methods.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPaymentMethods();
  }, []);

  const handleAdd = () => {
    setEditingMethod(null);
    setForm(emptyForm());
    setError('');
    setSuccess('');
    setDialogOpen(true);
  };

  const handleEdit = (method: PaymentMethod) => {
    setEditingMethod(method);

    setForm({
      name: method.name || '',
      type: (method.type || 'BANK') as MethodType,
      purpose: method.purpose || 'DEPOSIT',
      details: method.details || '',
      accountName: method.accountName || '',
      accountNumber: method.accountNumber || '',
      bankName: method.bankName || '',
      walletAddress: method.walletAddress || '',
      instructions: method.instructions || '',
      logoUrl: method.logoUrl || '',
      qrCodeUrl: method.qrCodeUrl || '',
      cryptoSymbol: method.cryptoSymbol || '',
      network: method.network || '',
      status: method.status === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE',
    });

    setError('');
    setSuccess('');
    setDialogOpen(true);
  };

  const handleChange = (
    field: keyof PaymentMethodForm,
    value: string
  ) => {
    setForm(previous => ({
      ...previous,
      [field]: value,
    }));
  };

  const uploadImage = async (
    file: File,
    kind: 'logo' | 'qr'
  ) => {
    const formData = new FormData();

    formData.append('image', file);
    formData.append('kind', kind);

    setUploading(kind);
    setError('');

    try {
      const response = await api.post(
        '/api/admin/payment-methods/upload',
        formData,
        {
          headers: {
            Authorization: getToken()
              ? `Bearer ${getToken()}`
              : '',
          },
        }
      );

      const url = response.data?.url;

      if (!url) {
        throw new Error('The upload did not return an image URL.');
      }

      handleChange(
        kind === 'logo' ? 'logoUrl' : 'qrCodeUrl',
        url
      );

      setSuccess(
        kind === 'logo'
          ? 'Logo uploaded.'
          : 'QR code uploaded.'
      );
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        err.message ||
        'Image upload failed.'
      );
    } finally {
      setUploading('');
    }
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      setError('Payment method name is required.');
      return;
    }

    if (form.type === 'CRYPTO' && !form.cryptoSymbol.trim()) {
      setError('Enter the cryptocurrency symbol.');
      return;
    }

    if (form.type === 'CRYPTO' && !form.network.trim()) {
      setError('Enter the blockchain network.');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    const payload = {
      name: form.name.trim(),
      type: form.type,
      purpose: form.purpose,
      details: form.details.trim(),
      accountName: form.accountName.trim(),
      accountNumber: form.accountNumber.trim(),
      bankName: form.bankName.trim(),
      walletAddress: form.walletAddress.trim(),
      instructions: form.instructions.trim(),
      logoUrl: form.logoUrl,
      qrCodeUrl: form.qrCodeUrl,
      cryptoSymbol: form.cryptoSymbol.trim().toUpperCase(),
      network: form.network.trim(),
      status: form.status,
    };

    try {
      if (editingMethod) {
        await api.patch(
          `/api/admin/payment-methods/${editingMethod.id}`,
          payload,
          getConfig()
        );

        setSuccess('Payment method updated successfully.');
      } else {
        await api.post(
          '/api/admin/payment-methods',
          payload,
          getConfig()
        );

        setSuccess('Payment method created successfully.');
      }

      setDialogOpen(false);
      await loadPaymentMethods();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        'Failed to save payment method.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (method: PaymentMethod) => {
    if (!window.confirm(`Delete payment method "${method.name}"?`)) {
      return;
    }

    try {
      setError('');
      setSuccess('');

      await api.delete(
        `/api/admin/payment-methods/${method.id}`,
        getConfig()
      );

      setSuccess('Payment method deleted successfully.');
      await loadPaymentMethods();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        'Failed to delete payment method.'
      );
    }
  };

  const uploadControl = (
    kind: 'logo' | 'qr',
    currentUrl: string
  ) => (
    <Stack spacing={1}>
      <Button
        component="label"
        variant="outlined"
        startIcon={<CloudUpload />}
        disabled={!!uploading}
      >
        {uploading === kind
          ? 'Uploading...'
          : kind === 'logo'
          ? 'Upload Logo'
          : 'Upload QR Code'}

        <input
          hidden
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={event => {
            const file = event.target.files?.[0];

            if (file) {
              void uploadImage(file, kind);
            }

            event.currentTarget.value = '';
          }}
        />
      </Button>

      {currentUrl && (
        <Box
          component="img"
          src={currentUrl}
          alt="Payment image preview"
          sx={{
            maxWidth: kind === 'logo' ? 100 : 180,
            maxHeight: 150,
            objectFit: 'contain',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
            p: 1,
          }}
        />
      )}

      <Typography variant="caption" color="text.secondary">
        JPG, PNG or WebP. Maximum 5 MB.
      </Typography>
    </Stack>
  );

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: '60vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4" fontWeight="bold">
            Payment Methods
          </Typography>

          <Typography color="text.secondary">
            Manage deposit and withdrawal payment instructions.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            startIcon={<ArrowBack />}
            onClick={() => navigate('/admin/settings')}
          >
            Settings
          </Button>

          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleAdd}
          >
            Add Payment Method
          </Button>
        </Stack>
      </Stack>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => setError('')}
        >
          {error}
        </Alert>
      )}

      {success && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          onClose={() => setSuccess('')}
        >
          {success}
        </Alert>
      )}

      {paymentMethods.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <Typography variant="h6" gutterBottom>
              No payment methods yet
            </Typography>

            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Add a bank account, cryptocurrency wallet, or other payment method.
            </Typography>

            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={handleAdd}
            >
              Add Payment Method
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {paymentMethods.map(method => (
            <Grid item xs={12} sm={6} lg={4} key={method.id}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="flex-start"
                    spacing={2}
                  >
                    <Stack
                      direction="row"
                      spacing={1.5}
                      alignItems="center"
                    >
                      {method.logoUrl && (
                        <Box
                          component="img"
                          src={method.logoUrl}
                          alt={`${method.name} logo`}
                          sx={{
                            width: 44,
                            height: 44,
                            objectFit: 'contain',
                          }}
                        />
                      )}

                      <Box>
                        <Typography variant="h6" fontWeight="bold">
                          {method.name}
                        </Typography>

                        <Typography variant="body2" color="text.secondary">
                          {method.type} · {method.purpose}
                        </Typography>
                      </Box>
                    </Stack>

                    <Chip
                      label={method.status}
                      size="small"
                      color={
                        method.status === 'ACTIVE'
                          ? 'success'
                          : 'default'
                      }
                    />
                  </Stack>

                  <Box sx={{ mt: 2 }}>
                    {method.cryptoSymbol && (
                      <Typography variant="body2">
                        <strong>Asset:</strong> {method.cryptoSymbol}
                      </Typography>
                    )}

                    {method.network && (
                      <Typography variant="body2">
                        <strong>Network:</strong> {method.network}
                      </Typography>
                    )}

                    {method.bankName && (
                      <Typography variant="body2">
                        <strong>Bank:</strong> {method.bankName}
                      </Typography>
                    )}

                    {method.accountName && (
                      <Typography variant="body2">
                        <strong>Account Name:</strong> {method.accountName}
                      </Typography>
                    )}

                    {method.accountNumber && (
                      <Typography variant="body2">
                        <strong>Account Number:</strong> {method.accountNumber}
                      </Typography>
                    )}

                    {method.walletAddress && (
                      <Typography
                        variant="body2"
                        sx={{ wordBreak: 'break-word' }}
                      >
                        <strong>Wallet:</strong> {method.walletAddress}
                      </Typography>
                    )}

                    {method.details && (
                      <Typography variant="body2" sx={{ mt: 1 }}>
                        {method.details}
                      </Typography>
                    )}

                    {method.instructions && (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 1 }}
                      >
                        {method.instructions}
                      </Typography>
                    )}

                    {method.qrCodeUrl && (
                      <Box
                        component="img"
                        src={method.qrCodeUrl}
                        alt={`${method.name} QR code`}
                        sx={{
                          display: 'block',
                          mt: 2,
                          width: 130,
                          height: 130,
                          objectFit: 'contain',
                        }}
                      />
                    )}
                  </Box>

                  <Stack direction="row" spacing={1} sx={{ mt: 3 }}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<Edit />}
                      onClick={() => handleEdit(method)}
                    >
                      Edit
                    </Button>

                    <Button
                      fullWidth
                      color="error"
                      variant="outlined"
                      startIcon={<Delete />}
                      onClick={() => handleDelete(method)}
                    >
                      Delete
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog
        open={dialogOpen}
        onClose={() =>
          !saving && !uploading && setDialogOpen(false)
        }
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>
          {editingMethod ? 'Edit Payment Method' : 'Add Payment Method'}
        </DialogTitle>

        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Payment Method Name"
                value={form.name}
                onChange={e => handleChange('name', e.target.value)}
                required
              />
            </Grid>

            <Grid item xs={12} sm={3}>
              <FormControl fullWidth>
                <InputLabel>Purpose</InputLabel>

                <Select
                  value={form.purpose}
                  label="Purpose"
                  onChange={e =>
                    handleChange('purpose', e.target.value)
                  }
                >
                  <MenuItem value="DEPOSIT">Deposit</MenuItem>
                  <MenuItem value="WITHDRAWAL">Withdrawal</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={3}>
              <FormControl fullWidth>
                <InputLabel>Type</InputLabel>

                <Select
                  value={form.type}
                  label="Type"
                  onChange={e =>
                    handleChange('type', e.target.value)
                  }
                >
                  <MenuItem value="BANK">Bank</MenuItem>
                  <MenuItem value="CRYPTO">Crypto</MenuItem>
                  <MenuItem value="CARD">Card</MenuItem>
                  <MenuItem value="MOBILE_MONEY">Mobile Money</MenuItem>
                  <MenuItem value="OTHER">Other</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {form.type === 'BANK' && (
              <>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Bank Name"
                    value={form.bankName}
                    onChange={e =>
                      handleChange('bankName', e.target.value)
                    }
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Account Name"
                    value={form.accountName}
                    onChange={e =>
                      handleChange('accountName', e.target.value)
                    }
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Account Number"
                    value={form.accountNumber}
                    onChange={e =>
                      handleChange('accountNumber', e.target.value)
                    }
                  />
                </Grid>
              </>
            )}

            {form.type === 'CRYPTO' && (
              <>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Crypto Symbol (BTC, ETH, USDT)"
                    value={form.cryptoSymbol}
                    onChange={e =>
                      handleChange('cryptoSymbol', e.target.value)
                    }
                  />
                </Grid>

                <Grid item xs={12} sm={8}>
                  <TextField
                    fullWidth
                    label="Blockchain Network"
                    value={form.network}
                    onChange={e =>
                      handleChange('network', e.target.value)
                    }
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Wallet Address"
                    value={form.walletAddress}
                    onChange={e =>
                      handleChange('walletAddress', e.target.value)
                    }
                    multiline
                    minRows={2}
                  />
                </Grid>
              </>
            )}

            {form.type !== 'BANK' && form.type !== 'CRYPTO' && (
              <>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Account / Recipient Name"
                    value={form.accountName}
                    onChange={e =>
                      handleChange('accountName', e.target.value)
                    }
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Account / Reference Number"
                    value={form.accountNumber}
                    onChange={e =>
                      handleChange('accountNumber', e.target.value)
                    }
                  />
                </Grid>
              </>
            )}

            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Payment Method Logo
              </Typography>

              {uploadControl('logo', form.logoUrl)}
            </Grid>

            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                QR Code (optional)
              </Typography>

              {uploadControl('qr', form.qrCodeUrl)}
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Payment Details"
                value={form.details}
                onChange={e =>
                  handleChange('details', e.target.value)
                }
                multiline
                minRows={2}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Instructions"
                value={form.instructions}
                onChange={e =>
                  handleChange('instructions', e.target.value)
                }
                multiline
                minRows={3}
              />
            </Grid>

            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>

                <Select
                  value={form.status}
                  label="Status"
                  onChange={e =>
                    handleChange('status', e.target.value)
                  }
                >
                  <MenuItem value="ACTIVE">Active</MenuItem>
                  <MenuItem value="INACTIVE">Inactive</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => setDialogOpen(false)}
            disabled={saving || !!uploading}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleSave}
            disabled={saving || !!uploading}
          >
            {saving
              ? <CircularProgress size={22} />
              : editingMethod
              ? 'Update'
              : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminPaymentMethods;
