import { Typography, Alert } from '@mui/material';
import { CodeBlock } from '@/components/docs/code-block';

export default function PreservationPage() {
  return (
    <>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Preservation Levels
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Pixel Vault preserves images at two levels. Level 1 is always available. Level 2 is an
        optional derivation for machine consumption.
      </Typography>

      <Alert severity="info" sx={{ mb: 3 }}>
        The two levels are complementary, not alternatives. Level 1 is the source of truth. Level 2
        is a convenient normalized representation. Always keep the original file.
      </Alert>

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Level 1 — Exact Original File
      </Typography>
      <Typography variant="body1" paragraph>
        The uploaded file bytes are stored as-is with no transcoding, re-encoding, or modification.
        This is the strongest preservation guarantee — what goes in is what comes out.
      </Typography>
      <Typography variant="body1" paragraph>
        <strong>What is stored:</strong>
      </Typography>
      <Typography variant="body1" component="ul" sx={{ pl: 2 }}>
        <li>The complete file bytes in their original container format</li>
        <li>Original filename, MIME type (verified by magic bytes), and byte size</li>
        <li><strong>SHA-256 hash</strong> at the file level for integrity verification</li>
      </Typography>
      <Typography variant="body1" paragraph>
        <strong>Integrity chain:</strong>
      </Typography>
      <Typography variant="body1" paragraph>
        Every artifact also has its own SHA-256 hash. The manifest records hashes at the file,
        chunk, and artifact level — forming a verifiable chain:
      </Typography>
      <CodeBlock
        language="text"
        code={`manifest.json (sha256: abc...)
├── original file (sha256: def...)
├── decoded raster (sha256: ghi...)
├── thumbnail (sha256: jkl...)
└── each chunk (sha256: mno..., pqr...)
                                    
Verify: download original → compute hash → compare to manifest`}
      />
      <Typography variant="body1" paragraph>
        <strong>Recovery:</strong> Download the original file artifact, verify its SHA-256 against
        the manifest, and you have the exact original image ready to use.
      </Typography>

      <Typography variant="h5" fontWeight={600} gutterBottom>
        Level 2 — Canonical Decoded Raster
      </Typography>
      <Typography variant="body1" paragraph>
        An optional derivation that normalizes the image into a consistent pixel representation.
        This is designed for downstream AI systems that need predictable, format-independent pixel
        access without parsing image container formats.
      </Typography>
      <Typography variant="body1" paragraph>
        <strong>Canonical format:</strong>
      </Typography>
      <Typography variant="body1" component="ul" sx={{ pl: 2 }}>
        <li><strong>Pixel format:</strong> RGBA8 (8 bits per channel, 4 channels — red, green, blue, alpha)</li>
        <li><strong>Origin:</strong> Top-left (first pixel is the top-left corner of the image)</li>
        <li><strong>Row order:</strong> Row-major (pixels ordered left-to-right, top-to-bottom)</li>
        <li><strong>Alpha:</strong> Straight alpha (not pre-multiplied)</li>
      </Typography>
      <Typography variant="body1" paragraph>
        <strong>Export encodings:</strong>
      </Typography>
      <Typography variant="body1" component="ul" sx={{ pl: 2 }}>
        <li><strong>Base64</strong> (default) — compact, widely supported</li>
        <li><strong>Hex</strong> — human-readable, useful for debugging</li>
        <li><strong>Binary</strong> — raw 0/1 representation for maximum transparency</li>
      </Typography>
      <Typography variant="body1" paragraph>
        <strong>Chunking:</strong> For large images, the encoded payload is automatically split
        into chunks (default threshold: 8MB). Each chunk has its own SHA-256 hash.
      </Typography>
      <Typography variant="body1" paragraph>
        <strong>Multi-frame handling:</strong> Animated images (GIF, WebP) can be configured to
        decode as first-frame only, all frames, or rejected outright. Each frame maintains the
        same canonical format.
      </Typography>

      <Typography variant="h5" fontWeight={600} gutterBottom>
        When to Use Each Level
      </Typography>
      <Typography variant="body1" component="ul" sx={{ pl: 2 }}>
        <li><strong>Use Level 1 when:</strong> You need the exact original file — archival,
        legal evidence, re-uploading to another service, or when format-specific metadata matters</li>
        <li><strong>Use Level 2 when:</strong> You need pixel data directly — feeding into a
        computer vision model, pixel-level analysis, cross-format comparison, or when you don&rsquo;t
        want to write parsers for multiple image formats</li>
        <li><strong>Use both:</strong> For maximum flexibility, keep the Level 1 original as
        source of truth and generate Level 2 raster data for programmatic access</li>
      </Typography>
    </>
  );
}
