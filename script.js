document.getElementById("compressBtn").onclick = async () => {
  const files = document.getElementById("upload").files;
  const width = parseInt(document.getElementById("width").value) || 800;
  const maxBytes = (parseInt(document.getElementById("maxSize").value) || 80) * 1024;

  const status = document.getElementById("status");
  status.textContent = "";

  if (!files.length) {
    alert("Please select image(s).");
    return;
  }

  for (const file of files) {
    const img = new Image();
    img.src = URL.createObjectURL(file);

    await new Promise((resolve) => {
      img.onload = async () => {
        const scale = width / img.width;
        const height = img.height * scale;

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        const blob = await compress(canvas, maxBytes);
        if (blob) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = file.name.replace(/\.[^/.]+$/, "") + ".jpg";
          a.click();
          URL.revokeObjectURL(url);
        } else {
          status.textContent += `⚠️ ${file.name} could not be compressed under ${maxBytes / 1024}KB\n`;
        }
        resolve();
      };
    });
  }
};

async function compress(canvas, maxBytes) {
  let minQ = 0.1;
  let maxQ = 0.95;
  let bestBlob = null;

  while (maxQ - minQ > 0.005) {
    const midQ = (minQ + maxQ) / 2;
    const blob = await new Promise(res => canvas.toBlob(res, "image/jpeg", midQ));
    if (blob && blob.size <= maxBytes) {
      bestBlob = blob;
      minQ = midQ;
    } else {
      maxQ = midQ;
    }
  }

  return bestBlob;
}