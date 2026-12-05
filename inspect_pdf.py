import pypdf
import os

pdf_path = 'Reiniciar 40+  Produto Principal.pdf'
reader = pypdf.PdfReader(pdf_path)
print(f"Total pages: {len(reader.pages)}")

for i, page in enumerate(reader.pages):
    txt = page.extract_text() or ""
    txt_clean = " ".join(txt.split())
    img_count = len(page.images)
    print(f"Page {i+1}: text_len={len(txt_clean)}, images={img_count} | preview: {txt_clean[:80]}")
