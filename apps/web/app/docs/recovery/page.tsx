import { Typography, Alert } from '@mui/material';
import { CodeBlock } from '@/components/docs/code-block';
import { ApiTable } from '@/components/docs/api-table';

const RECOVERY_ENDPOINTS = [
  { method: 'GET', path: '/api/assets', description: 'List all assets (paginated)' },
  { method: 'GET', path: '/api/assets/[id]', description: 'Get asset details and jobs' },
  { method: 'GET', path: '/api/assets/[id]/manifest', description: 'Get latest preservation manifest' },
  { method: 'GET', path: '/api/artifacts/[artifactId]/download', description: 'Get signed download URL for an artifact' },
  { method: 'GET', path: '/api/artifacts/[artifactId]/content', description: 'Get raw artifact content' },
];

export default function RecoveryPage() {
  return (
    <>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Image Recovery &amp; Export
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        How to retrieve your images from Pixel Vault — whether you need the original bytes or a
        reconstructed pixel representation.
      </Typography>

      <Alert severity="info" sx={{ mb: 3 }}>
        All recovery is API-driven. There is no bulk download button — recovery is designed for
        programmatic access by downstream AI systems and automation.
      </Alert>

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Step 1: List Your Assets
      </Typography>
      <Typography variant="body1" paragraph>
        Start by listing all preserved images. The response is paginated (default 20 per page):
      </Typography>
      <CodeBlock
        language="bash"
        code={`curl https://your-instance.com/api/assets

→ 200 OK
{
  "assets": [
    {
      "id": "clx...",
      "originalFileName": "photo.png",
      "mimeType": "image/png",
      "fileSizeBytes": 5242880,
      "sha256": "e3b0c44298fc1c149afbf4c8996fb924...",
      "status": "ready",
      "createdAt": "2026-07-28T12:00:00Z"
    }
  ],
  "nextCursor": "abc..."
}`}
      />
      <Typography variant="body1" paragraph>
        Use <code>nextCursor</code> to paginate: <code>GET /api/assets?cursor=abc...</code>
      </Typography>

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Step 2: Get the Preservation Manifest
      </Typography>
      <Typography variant="body1" paragraph>
        Each asset has a preservation manifest that describes everything stored about it —
        original file metadata, integrity hashes, decoded raster data, and artifact references:
      </Typography>
      <CodeBlock
        language="bash"
        code={`curl https://your-instance.com/api/assets/clx.../manifest

→ 200 OK (simplified)
{
  "version": "1.0",
  "assetId": "clx...",
  "originalFile": {
    "fileName": "photo.png",
    "mimeType": "image/png",
    "byteSize": 5242880,
    "sha256": "e3b0c44298fc1c149afbf4c8996fb924..."
  },
  "artifacts": [
    {
      "id": "art_...",
      "type": "ORIGINAL_FILE",
      "objectKey": "...",
      "contentType": "image/png",
      "byteSize": 5242880,
      "sha256": "e3b0c"
    },
    {
      "id": "art_...",
      "type": "MANIFEST_JSON",
      ...
    },
    {
      "id": "art_...",
      "type": "DECODED_RASTER_JSON",
      ...
    },
    {
      "id": "art_...",
      "type": "THUMBNAIL",
      ...
    }
  ],
  "decodedRaster": {
    "width": 1920,
    "height": 1080,
    "pixelFormat": "rgba8",
    "encoding": "base64",
    "totalFrames": 1,
    "data": "iVBORw0KG..." // base64-encoded pixel data
  },
  "thumbnailUrl": "https://...signed...",
  "fileSha256": "e3b0c44298fc1c149afbf4c8996fb924..."
}`}
      />

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Step 3: Download the Original File (Level 1)
      </Typography>
      <Typography variant="body1" paragraph>
        To get the exact original bytes — the strongest preservation guarantee — use the artifact
        download endpoint:
      </Typography>
      <CodeBlock
        language="bash"
        code={`# Get a signed download URL
curl https://your-instance.com/api/artifacts/art_.../download

→ 200 OK
{
  "downloadUrl": "https://storage...signed...",
  "expiresIn": 3600
}

# Download the original file
curl "$DOWNLOAD_URL" -o original-photo.png

# Verify integrity
shasum -a 256 original-photo.png
# → should match the manifest's fileSha256`}
      />
      <Typography variant="body1" paragraph>
        The download URL is pre-signed and expires in 1 hour. The file you get back is bit-for-bit
        identical to what was uploaded.
      </Typography>

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Step 4: Reconstruct from Canonical Raster (Level 2)
      </Typography>
      <Typography variant="body1" paragraph>
        If the processing job included decoded raster output, you can reconstruct an image from the
        canonical pixel data. This is useful when you need a normalized representation without relying
        on the original container format:
      </Typography>
      <CodeBlock
        language="javascript"
        code={`// Example: Reconstruct from manifest raster data
const manifest = await fetchManifest(assetId);

// Get the base64-encoded RGBA8 pixel data
const { width, height, data, encoding } = manifest.decodedRaster;

// Decode from base64
const pixelBytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));

// Create a canvas and draw the pixels
const canvas = document.createElement('canvas');
canvas.width = width;
canvas.height = height;
const ctx = canvas.getContext('2d');
const imageData = ctx.createImageData(width, height);
imageData.data.set(pixelBytes);
ctx.putImageData(imageData, 0, 0);

// Export as PNG
canvas.toBlob((blob) => {
  // blob is a standard PNG file you can save
}, 'image/png');`}
      />
      <Typography variant="body1" paragraph>
        The decoded raster is always RGBA8, top-left origin, row-major, straight alpha — regardless
        of the original format.
      </Typography>

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Artifact Types
      </Typography>
      <Typography variant="body1" paragraph>
        Each job produces artifacts that are stored alongside the asset:
      </Typography>
      <Typography variant="body1" component="ul" sx={{ pl: 2 }}>
        <li><strong>ORIGINAL_FILE</strong> — the exact uploaded bytes (source of truth)</li>
        <li><strong>MANIFEST_JSON</strong> — the self-describing preservation manifest</li>
        <li><strong>DECODED_RASTER_JSON</strong> — canonical RGBA8 pixel data (if requested)</li>
        <li><strong>THUMBNAIL</strong> — a small preview image</li>
      </Typography>

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Pin &amp; Retention
      </Typography>
      <Typography variant="body1" paragraph>
        By default, unpinned assets are automatically cleaned up after the configured retention
        period (<code>RETENTION_DAYS</code>, default 30). To prevent cleanup:
      </Typography>
      <CodeBlock
        language="bash"
        code={`# Pin an asset (prevents retention cleanup)
curl -X PATCH /api/assets/clx.../pin
→ { "id": "clx...", "pinned": true }

# Unpin
curl -X PATCH /api/assets/clx.../pin
→ { "id": "clx...", "pinned": false }`}
      />
      <Typography variant="body1" paragraph>
        Deleting an asset removes all its artifacts immediately:
      </Typography>
      <CodeBlock
        language="bash"
        code={`curl -X DELETE /api/assets/clx...
→ 204 No Content`}
      />

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Recovery Endpoints
      </Typography>
      <ApiTable endpoints={RECOVERY_ENDPOINTS} />
    </>
  );
}
