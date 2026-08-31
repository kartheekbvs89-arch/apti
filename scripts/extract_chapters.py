"""Extract content from each chapter of the PDF based on TOC page ranges."""
import PyPDF2
import json
import re
import os

PDF_PATH = '/home/z/my-project/upload/Quantitative apptitude.pdf'
OUT_DIR = '/home/z/my-project/scripts/chapters'
os.makedirs(OUT_DIR, exist_ok=True)

# Chapter list with page ranges (book page numbers, 1-indexed as printed)
# Actual PDF page = book page + 11 (book starts at PDF page 12 = book page 1)
# But let's use the printed page numbers from TOC and add offset.
# From extraction: PDF page 12 -> printed page 3 (Chapter 1 Number System starts)
# So offset = 12 - 3 = 9
OFFSET = 9

CHAPTERS = [
    # (num, title, section, start_printed, end_printed)
    (1, "Number System", "Arithmetical Ability", 3, 50),
    (2, "H.C.F. and L.C.M. of Numbers", "Arithmetical Ability", 51, 68),
    (3, "Decimal Fractions", "Arithmetical Ability", 69, 94),
    (4, "Simplification", "Arithmetical Ability", 95, 179),
    (5, "Square Roots and Cube Roots", "Arithmetical Ability", 180, 205),
    (6, "Average", "Arithmetical Ability", 206, 239),
    (7, "Problems on Numbers", "Arithmetical Ability", 240, 263),
    (8, "Problems on Ages", "Arithmetical Ability", 264, 277),
    (9, "Surds and Indices", "Arithmetical Ability", 278, 296),
    (10, "Logarithms", "Arithmetical Ability", 297, 307),
    (11, "Percentage", "Arithmetical Ability", 308, 373),
    (12, "Profit and Loss", "Arithmetical Ability", 374, 425),
    (13, "Ratio and Proportion", "Arithmetical Ability", 426, 475),
    (14, "Partnership", "Arithmetical Ability", 476, 492),
    (15, "Chain Rule", "Arithmetical Ability", 493, 509),
    (16, "Pipes and Cisterns", "Arithmetical Ability", 510, 525),
    (17, "Time and Work", "Arithmetical Ability", 526, 561),
    (18, "Time and Distance", "Arithmetical Ability", 562, 599),
    (19, "Boats and Streams", "Arithmetical Ability", 600, 611),
    (20, "Problems on Trains", "Arithmetical Ability", 612, 632),
    (21, "Alligation or Mixture", "Arithmetical Ability", 633, 640),
    (22, "Simple Interest", "Arithmetical Ability", 641, 662),
    (23, "Compound Interest", "Arithmetical Ability", 663, 687),
    (24, "Area", "Arithmetical Ability", 688, 765),
    (25, "Volume and Surface Area", "Arithmetical Ability", 766, 813),
    (26, "Races and Games of Skill", "Arithmetical Ability", 814, 818),
    (27, "Calendar", "Arithmetical Ability", 819, 822),
    (28, "Clocks", "Arithmetical Ability", 823, 833),
    (29, "Stocks and Shares", "Arithmetical Ability", 834, 840),
    (30, "Permutations and Combinations", "Arithmetical Ability", 841, 849),
    (31, "Probability", "Arithmetical Ability", 850, 860),
    (32, "True Discount", "Arithmetical Ability", 861, 865),
    (33, "Banker's Discount", "Arithmetical Ability", 866, 869),
    (34, "Heights and Distances", "Arithmetical Ability", 870, 876),
    (35, "Odd Man Out and Series", "Arithmetical Ability", 877, 883),
    (36, "Tabulation", "Data Interpretation", 887, 904),
    (37, "Bar Graphs", "Data Interpretation", 905, 922),
    (38, "Pie Chart", "Data Interpretation", 923, 936),
    (39, "Line Graphs", "Data Interpretation", 937, 952),
]

with open(PDF_PATH, 'rb') as f:
    reader = PyPDF2.PdfReader(f)
    total = len(reader.pages)
    print(f"Total PDF pages: {total}")
    
    for num, title, section, start_p, end_p in CHAPTERS:
        pdf_start = start_p + OFFSET - 1  # 0-indexed
        pdf_end = end_p + OFFSET  # exclusive
        pdf_start = max(0, min(pdf_start, total))
        pdf_end = max(pdf_start + 1, min(pdf_end, total))
        text_parts = []
        for i in range(pdf_start, pdf_end):
            try:
                t = reader.pages[i].extract_text()
                if t:
                    text_parts.append(t)
            except Exception as e:
                print(f"  Error on page {i}: {e}")
        full_text = '\n'.join(text_parts)
        out_path = os.path.join(OUT_DIR, f'ch{num:02d}.txt')
        with open(out_path, 'w', encoding='utf-8') as out:
            out.write(full_text)
        print(f"Ch{num:02d} {title}: pages {pdf_start+1}-{pdf_end} -> {len(full_text)} chars")

print("Done extracting.")
