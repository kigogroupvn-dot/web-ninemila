"""Tìm tiêu điểm (đầu người) của ảnh để cắt banner không lệch -> src/data/tieu-diem.json  {"/img/..webp": [x%, y% của đầu, tỉ lệ rộng/cao]}
Dùng mô hình tách người (core/models/selfie_segmenter.tflite) như core/tools/catalog.py: đầu = phần trên cùng của người.
Ảnh không có người (ảnh sản phẩm) để giữa "50% 50%".
Chạy: core/.venv-media/Scripts/python.exe tools/tieu_diem.py
"""
import glob, json, os, sys
import cv2
import numpy as np
import mediapipe as mp
from mediapipe.tasks.python import BaseOptions, vision

sys.stdout.reconfigure(encoding="utf8")
DAY = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MODEL = os.path.abspath(os.path.join(DAY, "..", "..", "core", "models", "selfie_segmenter.tflite"))
seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
    base_options=BaseOptions(model_asset_path=MODEL), running_mode=vision.RunningMode.IMAGE,
    output_confidence_masks=True, output_category_mask=False))

out = {}
for f in sorted(glob.glob(os.path.join(DAY, "public", "img", "*", "*.webp"))):
    rel = "/img/" + os.path.relpath(f, os.path.join(DAY, "public", "img")).replace("\\", "/")
    if not any(k in rel for k in ("/md/", "/nhu/", "/thao/", "/ph/")):
        continue
    im = cv2.imdecode(np.fromfile(f, np.uint8), cv2.IMREAD_COLOR)
    A = round(im.shape[1] / im.shape[0], 3)
    im = cv2.resize(im, (256, int(256 * im.shape[0] / im.shape[1])))
    m = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(im, cv2.COLOR_BGR2RGB))).confidence_masks[0].numpy_view().squeeze()
    mask = (m > 0.5).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(mask)
    if n < 2:
        out[rel] = [50, 50, A]
        continue
    big = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    ys, xs = np.where(lab == big)
    if len(ys) < 0.04 * m.size:
        out[rel] = [50, 50, A]
        continue
    y0 = ys.min()
    hh = min((ys.max() - y0) * 0.22, m.shape[0] * 0.3)
    band = ys < y0 + hh
    cx = (xs[band].min() + xs[band].max()) / 2 / m.shape[1] * 100
    cy = (y0 + hh / 2) / m.shape[0] * 100
    out[rel] = [round(cx), round(cy), A]
json.dump(out, open(os.path.join(DAY, "src", "data", "tieu-diem.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
for k, v in out.items():
    print(k, v)
