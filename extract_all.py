import fitz # PyMuPDF
import os

pdf_path = "Reiniciar 40+  Produto Principal.pdf"
doc = fitz.open(pdf_path)

out_dir = "extracted_pages"
os.makedirs(out_dir, exist_ok=True)

print(f"Total pages: {len(doc)}")

for page_idx in range(len(doc)):
    page = doc[page_idx]
    text = page.get_text().strip()
    print(f"--- Page {page_idx + 1} --- (text len: {len(text)})")
    if text:
        print(text[:300])
        print("...")

    # Render high-res image of page
    pix = page.get_pixmap(dpi=150)
    img_path = os.path.join(out_dir, f"page_{page_idx + 1:02d}.jpg")
    pix.save(img_path)
    print(f"Saved {img_path} ({pix.width}x{pix.height})")
