'use client';

import React, { useEffect, useState } from 'react';
import {
  Typography,
  Card,
  CardContent,
  Stack,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Switch,
  FormControlLabel,
  TextField,
  Button,
  Skeleton,
  Alert,
  Snackbar,
} from '@mui/material';
import { PageContainer } from '@/components/layout/page-container';

interface SettingsData {
  defaultEncoding: string;
  defaultDecodeSettings: {
    applyExifOrientation?: boolean;
    decodeAnimation?: string;
    colorNormalization?: string;
  };
  retentionDays: number;
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  async function fetchSettings() {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        setSettings(data);
      }
    } catch {
      // Use defaults
      setSettings({
        defaultEncoding: 'base64',
        defaultDecodeSettings: {},
        retentionDays: 30,
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!settings) return;
    setSaving(true);
    try {
      await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      setSnackbarOpen(true);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Skeleton variant="rectangular" height={400} />;

  return (
    <PageContainer maxWidth="sm">
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Settings
      </Typography>

        {settings && (
          <Stack spacing={3}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Default Encoding
                </Typography>
                <FormControl fullWidth size="small">
                  <InputLabel>Payload Encoding</InputLabel>
                  <Select
                    value={settings.defaultEncoding}
                    label="Payload Encoding"
                    onChange={(e) => setSettings({ ...settings, defaultEncoding: e.target.value })}
                  >
                    <MenuItem value="base64">Base64 (default)</MenuItem>
                    <MenuItem value="hex">Hex</MenuItem>
                    <MenuItem value="binary">Binary</MenuItem>
                  </Select>
                </FormControl>
              </CardContent>
            </Card>

            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Default Decode Settings
                </Typography>
                <Stack spacing={2}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.defaultDecodeSettings.applyExifOrientation ?? false}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            defaultDecodeSettings: {
                              ...settings.defaultDecodeSettings,
                              applyExifOrientation: e.target.checked,
                            },
                          })
                        }
                      />
                    }
                    label="Apply EXIF Orientation"
                  />
                  <FormControl fullWidth size="small">
                    <InputLabel>Animation Handling</InputLabel>
                    <Select
                      value={settings.defaultDecodeSettings.decodeAnimation ?? 'first-frame'}
                      label="Animation Handling"
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          defaultDecodeSettings: {
                            ...settings.defaultDecodeSettings,
                            decodeAnimation: e.target.value,
                          },
                        })
                      }
                    >
                      <MenuItem value="first-frame">First frame only</MenuItem>
                      <MenuItem value="all-frames">All frames</MenuItem>
                      <MenuItem value="reject">Reject animated</MenuItem>
                    </Select>
                  </FormControl>
                  <FormControl fullWidth size="small">
                    <InputLabel>Color Normalization</InputLabel>
                    <Select
                      value={settings.defaultDecodeSettings.colorNormalization ?? 'none'}
                      label="Color Normalization"
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          defaultDecodeSettings: {
                            ...settings.defaultDecodeSettings,
                            colorNormalization: e.target.value,
                          },
                        })
                      }
                    >
                      <MenuItem value="none">None</MenuItem>
                      <MenuItem value="srgb">sRGB</MenuItem>
                    </Select>
                  </FormControl>
                </Stack>
              </CardContent>
            </Card>

            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Retention
                </Typography>
                <TextField
                  label="Retention Period (days)"
                  type="number"
                  size="small"
                  value={settings.retentionDays}
                  onChange={(e) =>
                    setSettings({ ...settings, retentionDays: parseInt(e.target.value) || 30 })
                  }
                  inputProps={{ min: 1, max: 365 }}
                  helperText="Unpinned assets older than this will be cleaned up"
                />
              </CardContent>
            </Card>

            <Button variant="contained" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save Settings'}
            </Button>
          </Stack>
        )}

        <Snackbar
          open={snackbarOpen}
          autoHideDuration={3000}
          onClose={() => setSnackbarOpen(false)}
          message="Settings saved"
        />
      </PageContainer>
  );
}
