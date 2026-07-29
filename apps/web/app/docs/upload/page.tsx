import { Typography } from '@mui/material';
import { CodeBlock } from '@/components/docs/code-block';
import { ApiTable } from '@/components/docs/api-table';

const UPLOAD_ENDPOINTS = [
  { method: 'POST', path: '/api/uploads/init', description: 'Create upload session with signed URL' },
  { method: 'PUT', path: '(signed URL)', description: 'Upload file bytes directly to storage' },
  { method: 'POST', path: '/api/uploads/complete', description: 'Verify upload, compute SHA-256, register asset' },
  { method: 'POST', path: '/api/uploads/direct', description: 'Single-request upload (small files, dev mode)' },
];

export default function UploadPage() {
  return (
    <>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Upload Flow
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        How to upload images through the preservation pipeline — from client to verifiable asset.
      </Typography>

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Overview
      </Typography>
      <Typography variant="body1" paragraph>
        The upload flow uses a two-step pattern for reliability: first request a signed upload URL, then PUT
        the file bytes directly to it. This keeps large file transfers off your application server and avoids
        unnecessary buffering.
      </Typography>

      <Typography variant="h6" fontWeight={600} gutterBottom>
        Step 1: Initialize Upload
      </Typography>
      <Typography variant="body1" paragraph>
        Send the file metadata to get a signed URL and asset ID:
      </Typography>
      <CodeBlock
        language="json"
        code={`POST /api/uploads/init
{
  "fileName": "photo.png",
  "mimeType": "image/png",
  "fileSizeBytes": 5242880
}

→ 201 Created
{
  "assetId": "clx...",
  "uploadUrl": "https://storage.example.com/...?signature=...",
  "expiresIn": 900
}`}
      />
      <Typography variant="body1" paragraph>
        The <code>uploadUrl</code> is pre-signed and expires in 15 minutes. Upload the file bytes as a raw
        PUT request to this URL.
      </Typography>

      <Typography variant="h6" fontWeight={600} gutterBottom>
        Step 2: Upload File Bytes
      </Typography>
      <Typography variant="body1" paragraph>
        PUT the raw file bytes to the signed URL. No multipart form — just the raw binary payload:
      </Typography>
      <CodeBlock
        language="bash"
        code={`curl -X PUT "$UPLOAD_URL" \\
  -H "Content-Type: image/png" \\
  --data-binary @photo.png`}
      />

      <Typography variant="h6" fontWeight={600} gutterBottom>
        Step 3: Complete Upload
      </Typography>
      <Typography variant="body1" paragraph>
        Confirm the upload so the server verifies the file and registers the asset:
      </Typography>
      <CodeBlock
        language="json"
        code={`POST /api/uploads/complete
{ "assetId": "clx..." }

→ 200 OK
{
  "assetId": "clx...",
  "status": "ready",
  "sha256": "e3b0c44298fc1c149afbf4c8996fb924...",
  "mimeType": "image/png",
  "fileSizeBytes": 5242880
}`}
      />

      <Typography variant="h5" fontWeight={600} gutterBottom>
        MIME Verification
      </Typography>
      <Typography variant="body1" paragraph>
        The server never trusts the file extension. During the complete step, MIME type is detected
        from the file&apos;s <strong>magic bytes</strong> (the first few bytes of the file header).
        This prevents MIME-type spoofing and ensures accurate format identification.
      </Typography>
      <Typography variant="body1" paragraph>
        If the detected MIME type doesn&apos;t match what was declared during init, the upload is
        rejected with a 422 response.
      </Typography>

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Creating a Processing Job
      </Typography>
      <Typography variant="body1" paragraph>
        Once the asset is registered, create a processing job to decode the image and build the
        preservation manifest:
      </Typography>
      <CodeBlock
        language="json"
        code={`POST /api/jobs
{
  "assetId": "clx...",
  "settings": {
    "includeDecodedRaster": true,
    "payloadEncoding": "base64",
    "applyExifOrientation": false,
    "decodeAnimation": "first-frame"
  }
}`}
      />

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Endpoints
      </Typography>
      <ApiTable endpoints={UPLOAD_ENDPOINTS} />
    </>
  );
}
