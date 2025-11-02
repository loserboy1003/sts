const upload    = document.getElementById('upload');
const download  = document.getElementById('download');
const canvas    = document.getElementById('canvas');
const ctx       = canvas.getContext('2d');

// 1. Get *real* device pixel resolution (handles Hi-DPI)
const targetW = screen.width  * window.devicePixelRatio;
const targetH = screen.height * window.devicePixelRatio;

let originalImg = null;
let stretchedBlob = null;

upload.addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = ev => {
    originalImg = new Image();
    originalImg.onload = () => {
      // Set canvas to exact device resolution
      canvas.width  = targetW;
      canvas.height = targetH;

      // Clear & stretch (imageSmoothingQuality = high for crisp scaling)
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.clearRect(0, 0, targetW, targetH);
      ctx.drawImage(originalImg, 0, 0, targetW, targetH);

      // Export **lossless** PNG (or keep original format if lossless)
      canvas.toBlob(blob => {
        stretchedBlob = blob;
        download.disabled = false;
        download.textContent = `Download (${targetW}×${targetH})`;
      }, 'image/png'); // PNG = 100% lossless
    };
    originalImg.src = ev.target.result;
  };
  reader.readAsDataURL(file);
});

download.addEventListener('click', () => {
  if (!stretchedBlob) return;

  const a = document.createElement('a');
  a.href = URL.createObjectURL(stretchedBlob);
  a.download = `stretched_${targetW}x${targetH}.png`;
  a.click();

  // Clean up
  URL.revokeObjectURL(a.href);
});