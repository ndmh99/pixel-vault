import { Typography } from '@mui/material';
import { CodeBlock } from '@/components/docs/code-block';

export default function ManifestPage() {
  return (
    <>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Manifest Schema
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        The preservation manifest is a self-describing JSON document that records everything about
        a preserved image — original metadata, integrity hashes, decoded raster data, and
        artifact references.
      </Typography>

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Top-Level Structure
      </Typography>
      <Typography variant="body1" component="ul" sx={{ pl: 2 }}>
        <li><strong>version</strong> (string) — Manifest schema version</li>
        <li><strong>assetId</strong> (string) — Unique asset identifier</li>
        <li><strong>originalFileName</strong> (string) — Original uploaded filename</li>
        <li><strong>mimeType</strong> (string) — Verified MIME type</li>
        <li><strong>fileSizeBytes</strong> (number) — Original file size</li>
        <li><strong>fileSha256</strong> (string) — SHA-256 of original file</li>
        <li><strong>uploadedAt</strong> (string) — ISO 8601 upload timestamp</li>
        <li><strong>metadata</strong> (object) — Extracted image metadata</li>
        <li><strong>decodedRaster</strong> (object | null) — Canonical pixel data (if requested)</li>
        <li><strong>thumbnailUrl</strong> (string | null) — Signed preview URL</li>
        <li><strong>artifacts</strong> (array) — References to stored artifacts</li>
      </Typography>

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Example Manifest
      </Typography>
      <CodeBlock
        language="json"
        code={`{
  "version": "1.0",
  "assetId": "clx...",
  "originalFileName": "photo.png",
  "mimeType": "image/png",
  "fileSizeBytes": 5242880,
  "fileSha256": "e3b0c44298fc1c149afbf4c8996fb924...",
  "uploadedAt": "2026-07-28T12:00:00.000Z",
  "metadata": {
    "width": 1920,
    "height": 1080,
    "format": "png",
    "hasAlpha": true,
    "bitsPerChannel": 8,
    "colorSpace": "srgb",
    "frameCount": 1
  },
  "decodedRaster": {
    "width": 1920,
    "height": 1080,
    "pixelFormat": "rgba8",
    "encoding": "base64",
    "totalFrames": 1,
    "frameMode": "first-frame",
    "frameCount": 1,
    "data": "iVBORw0KG...",
    "byteSize": 8294400,
    "chunks": null
  },
  "thumbnailUrl": "https://storage...signed...",
  "previewSample": "iVBOR...",
  "previewTruncated": false,
  "processorVersion": "0.1.0 (inline)",
  "exifOrientationApplied": false,
  "colorNormalization": "none",
  "frameMode": "first-frame",
  "artifacts": [
    {
      "id": "art_...",
      "type": "ORIGINAL_FILE",
      "objectKey": "assets/clx.../original",
      "contentType": "image/png",
      "byteSize": 5242880,
      "sha256": "e3b0c..."
    }
  ]
}`}
      />

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Verifying Integrity
      </Typography>
      <Typography variant="body1" paragraph>
        The manifest itself is stored as an artifact with its own SHA-256 hash. To verify end-to-end
        integrity:
      </Typography>
      <Typography variant="body1" component="ol" sx={{ pl: 2 }}>
        <li>Download the manifest JSON</li>
        <li>Verify the manifest artifact SHA-256 against what the API reports</li>
        <li>Download the original file artifact using the download endpoint</li>
        <li>Compute SHA-256 of the downloaded file: <code>shasum -a 256 file.png</code></li>
        <li>Compare against <code>fileSha256</code> in the manifest — they must match</li>
        <li>For decoded raster data, decode from base64 and verify the resulting buffer</li>
      </Typography>
    </>
  );
}
