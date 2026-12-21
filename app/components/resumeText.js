export async function extractResumeText(file) {
  const extension = file.name.split(".").pop()?.toLowerCase();

  if (extension === "txt") {
    return file.text();
  }

  if (extension === "docx") {
    const mammoth = await import("mammoth");
    const { value } = await mammoth.extractRawText({
      arrayBuffer: await file.arrayBuffer(),
    });
    return value;
  }

  if (extension === "pdf") {
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/legacy/build/pdf.worker.mjs",
      import.meta.url,
    ).toString();

    const loadingTask = pdfjs.getDocument({
      data: new Uint8Array(await file.arrayBuffer()),
    });

    try {
      const document = await loadingTask.promise;
      const pages = [];

      for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
        const page = await document.getPage(pageNumber);
        const content = await page.getTextContent();
        pages.push(content.items.map((item) => item.str).join(" "));
      }

      return pages.join(" ");
    } finally {
      await loadingTask.destroy();
    }
  }

  throw new Error("Choose a PDF, DOCX, or TXT resume.");
}
