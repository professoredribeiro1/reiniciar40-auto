import os
import shutil
from PIL import Image

os.makedirs('web/assets/meals', exist_ok=True)
os.makedirs('web/assets/foods', exist_ok=True)
os.makedirs('web/assets/pages', exist_ok=True)
os.makedirs('web/assets/heroes', exist_ok=True)

# 1. Copy all 21 full pages for Reader Mode
for i in range(1, 22):
    src = f'extracted_pages/page_{i:02d}.jpg'
    dst = f'web/assets/pages/page_{i:02d}.jpg'
    shutil.copy2(src, dst)
print("Copied 21 pages to web/assets/pages/")

# 2. Crop meal photos for the 7 days (pages 14 to 20)
days = ['dia_1', 'dia_2', 'dia_3', 'dia_4', 'dia_5', 'dia_6', 'dia_7']
meal_coords = {
    'cafe': (96, 755, 308, 970),
    'almoco': (646, 755, 858, 970),
    'lanche': (96, 1030, 308, 1245),
    'jantar': (646, 1030, 858, 1245)
}

for idx, day in enumerate(days):
    page_num = 14 + idx
    img_path = f'extracted_pages/page_{page_num:02d}.jpg'
    img = Image.open(img_path)
    for meal, box in meal_coords.items():
        cropped = img.crop(box)
        save_path = f'web/assets/meals/{day}_{meal}.jpg'
        cropped.save(save_path, quality=90)
    print(f"Cropped 4 meals for {day} (page {page_num})")

# 3. Crop food photos (page 7: alimentos 1-6, page 8: alimentos 7-12)
p7 = Image.open('extracted_pages/page_07.jpg')
food_coords_p7 = [
    ('01_linhaca', (60, 560, 400, 725)),
    ('02_salmao', (450, 560, 790, 725)),
    ('03_brocolis', (840, 560, 1180, 725)),
    ('04_ovos', (60, 1030, 400, 1195)),
    ('05_curcuma', (450, 1030, 790, 1195)),
    ('06_grao_de_bico', (840, 1030, 1180, 1195)),
]
for name, box in food_coords_p7:
    p7.crop(box).save(f'web/assets/foods/{name}.jpg', quality=90)

p8 = Image.open('extracted_pages/page_08.jpg')
food_coords_p8 = [
    ('07_azeite', (60, 435, 400, 600)),
    ('08_castanha', (450, 435, 790, 600)),
    ('09_cha_verde', (840, 435, 1180, 600)),
    ('10_abacate', (60, 930, 400, 1095)),
    ('11_espinafre', (450, 930, 790, 1095)),
    ('12_kefir', (840, 930, 1180, 1095)),
]
for name, box in food_coords_p8:
    p8.crop(box).save(f'web/assets/foods/{name}.jpg', quality=90)

print("Finished cropping all food & meal assets!")
