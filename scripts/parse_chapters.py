"""Improved parser: handle multiple exercise/answer sections, a-e options, ILLUSTRATIVE EXAMPLES variant."""
import os
import re
import json

IN_DIR = '/home/z/my-project/scripts/chapters'
OUT_DIR = '/home/z/my-project/scripts/parsed'
os.makedirs(OUT_DIR, exist_ok=True)

CHAPTERS = [
    (1, "Number System", "Arithmetical Ability"),
    (2, "H.C.F. and L.C.M. of Numbers", "Arithmetical Ability"),
    (3, "Decimal Fractions", "Arithmetical Ability"),
    (4, "Simplification", "Arithmetical Ability"),
    (5, "Square Roots and Cube Roots", "Arithmetical Ability"),
    (6, "Average", "Arithmetical Ability"),
    (7, "Problems on Numbers", "Arithmetical Ability"),
    (8, "Problems on Ages", "Arithmetical Ability"),
    (9, "Surds and Indices", "Arithmetical Ability"),
    (10, "Logarithms", "Arithmetical Ability"),
    (11, "Percentage", "Arithmetical Ability"),
    (12, "Profit and Loss", "Arithmetical Ability"),
    (13, "Ratio and Proportion", "Arithmetical Ability"),
    (14, "Partnership", "Arithmetical Ability"),
    (15, "Chain Rule", "Arithmetical Ability"),
    (16, "Pipes and Cisterns", "Arithmetical Ability"),
    (17, "Time and Work", "Arithmetical Ability"),
    (18, "Time and Distance", "Arithmetical Ability"),
    (19, "Boats and Streams", "Arithmetical Ability"),
    (20, "Problems on Trains", "Arithmetical Ability"),
    (21, "Alligation or Mixture", "Arithmetical Ability"),
    (22, "Simple Interest", "Arithmetical Ability"),
    (23, "Compound Interest", "Arithmetical Ability"),
    (24, "Area", "Arithmetical Ability"),
    (25, "Volume and Surface Area", "Arithmetical Ability"),
    (26, "Races and Games of Skill", "Arithmetical Ability"),
    (27, "Calendar", "Arithmetical Ability"),
    (28, "Clocks", "Arithmetical Ability"),
    (29, "Stocks and Shares", "Arithmetical Ability"),
    (30, "Permutations and Combinations", "Arithmetical Ability"),
    (31, "Probability", "Arithmetical Ability"),
    (32, "True Discount", "Arithmetical Ability"),
    (33, "Banker's Discount", "Arithmetical Ability"),
    (34, "Heights and Distances", "Arithmetical Ability"),
    (35, "Odd Man Out and Series", "Arithmetical Ability"),
    (36, "Tabulation", "Data Interpretation"),
    (37, "Bar Graphs", "Data Interpretation"),
    (38, "Pie Chart", "Data Interpretation"),
    (39, "Line Graphs", "Data Interpretation"),
]


def clean_text(t):
    if not t:
        return ''
    t = t.replace('\u00a0', ' ')
    lines = t.split('\n')
    out = []
    for ln in lines:
        ln = re.sub(r'[ \t]+', ' ', ln).strip()
        if ln:
            out.append(ln)
    return '\n'.join(out)


def find_marker_positions(text, marker):
    """Find all positions where marker appears at start of a line (case-insensitive)."""
    pattern = re.compile(r'(?m)^\s*' + re.escape(marker) + r'\s*$')
    return [m.start() for m in pattern.finditer(text)]


def parse_solved_examples(text):
    """Parse 'Ex. N. question ... Sol. ...' blocks."""
    examples = []
    pattern = re.compile(r'Ex\.\s*(\d+)\s*[.:]?\s*', re.IGNORECASE)
    matches = list(pattern.finditer(text))
    seen_nums = set()
    for i, m in enumerate(matches):
        num = int(m.group(1))
        if num in seen_nums:
            continue
        start = m.end()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        chunk = text[start:end].strip()
        sol_match = re.search(r'\bSol\.\s*', chunk)
        if sol_match:
            q = chunk[:sol_match.start()].strip()
            sol = chunk[sol_match.end():].strip()
        else:
            q = chunk
            sol = ''
        q = clean_text(q)
        sol = clean_text(sol)
        if q and len(q) < 1500 and not q.lower().startswith(('test', 'note:')):
            examples.append({'num': num, 'question': q, 'solution': sol})
            seen_nums.add(num)
    return examples


def parse_exercise_questions(text):
    """Parse objective questions with options (a)-(e)."""
    questions = []
    # Find numbered question starts
    pattern = re.compile(r'(?m)^\s*(\d{1,4})\.\s+(?=[A-Z(])')
    matches = list(pattern.finditer(text))
    seen_nums = set()
    for i, m in enumerate(matches):
        num = int(m.group(1))
        if num in seen_nums:
            continue
        start = m.end()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        chunk = text[start:end].strip()
        # Find options (a) (b) (c) (d) (e)
        opt_positions = []
        for om in re.finditer(r'\(\s*([a-e])\s*\)', chunk, re.IGNORECASE):
            opt_positions.append((om.start(), om.end(), om.group(1).lower()))
        # Filter: keep only options that come AFTER the first 3 chars and aren't part of math expressions
        # Take first 4-5 options
        opts_clean = []
        if len(opt_positions) >= 2:
            # Question text is before first option
            q_text = chunk[:opt_positions[0][0]].strip()
            for j, (s, e, letter) in enumerate(opt_positions):
                # option value is between this option's end and next option's start
                if j + 1 < len(opt_positions):
                    val = chunk[e:opt_positions[j + 1][0]].strip()
                else:
                    val = chunk[e:].strip()
                # Cut value if too long
                val = val[:200]
                opts_clean.append((letter, val))
        else:
            q_text = chunk
        q_text = clean_text(q_text)
        if not q_text or len(q_text) < 5 or len(q_text) > 1000:
            continue
        if len(opts_clean) < 2:
            continue
        # Skip if it looks like solution text
        if re.match(r'^(Sol|Solution|Let|Given|Required)', q_text):
            continue
        # Skip if first option is too long (likely not real options)
        if any(len(v) > 150 for _, v in opts_clean):
            continue
        questions.append({'num': num, 'question': q_text, 'options': opts_clean})
        seen_nums.add(num)
    return questions


def parse_all_answers(text):
    """Parse ALL answer keys across the entire chapter text."""
    answers = {}
    pattern = re.compile(r'(\d{1,4})\s*\.\s*\(\s*([a-e])\s*\)', re.IGNORECASE)
    for m in pattern.finditer(text):
        num = int(m.group(1))
        letter = m.group(2).lower()
        # Don't overwrite if already set (first occurrence wins, typically the answer key)
        if num not in answers:
            answers[num] = letter
    return answers


def parse_formulas(theory_text):
    """Extract formula-like lines from theory section."""
    formulas = []
    lines = theory_text.split('\n')
    seen = set()
    for ln in lines:
        ln_stripped = ln.strip()
        if not ln_stripped or len(ln_stripped) > 200 or len(ln_stripped) < 5:
            continue
        # Must have = and look formula-like
        if '=' not in ln_stripped:
            continue
        # Skip junk lines
        skip_tokens = ['ex.', 'sol.', 'given', '∴', 'required', 'hence', 'so,', 'let ', 'we have', 'clearly']
        if any(ln_stripped.lower().startswith(t) for t in skip_tokens):
            continue
        # Must contain math-like content (letters and digits or symbols)
        if not any(c.isalpha() for c in ln_stripped):
            continue
        key = ln_stripped.lower()
        if key not in seen:
            seen.add(key)
            formulas.append(ln_stripped)
    return formulas[:30]


def extract_theory_section(text):
    """Extract theory/concepts section before solved examples."""
    markers = ['SOLVED EXAMPLES', 'ILLUSTRATIVE EXAMPLES', 'ILLUSTRATIONS', 'EXERCISE']
    earliest = None
    for marker in markers:
        for m in re.finditer(r'(?m)^\s*' + re.escape(marker) + r'\s*$', text):
            if earliest is None or m.start() < earliest:
                earliest = m.start()
                break
    if earliest is not None:
        return text[:earliest]
    return text


def extract_solved_section(text):
    """Extract text from SOLVED/ILLUSTRATIVE EXAMPLES to first EXERCISE."""
    start_markers = ['SOLVED EXAMPLES', 'ILLUSTRATIVE EXAMPLES', 'ILLUSTRATIONS']
    start_m = None
    for marker in start_markers:
        for m in re.finditer(r'(?m)^\s*' + re.escape(marker) + r'\s*$', text):
            if start_m is None or m.start() < start_m.start():
                start_m = m
    if not start_m:
        return ''
    # Find first EXERCISE marker after start
    end_m = None
    for m in re.finditer(r'(?m)^\s*EXERCISE\s*$', text):
        if m.start() > start_m.end():
            end_m = m
            break
    if end_m:
        return text[start_m.end():end_m.start()]
    return text[start_m.end():start_m.end() + 15000]


def extract_all_exercise_sections(text):
    """Extract ALL exercise sections (objective + data sufficiency).
    Marker 'EXERCISE' may appear with junk before/after on the same line.
    """
    sections = []
    # Find all EXERCISE markers - allow any chars before EXERCISE on the line, and optional suffix like -A, -B, en-dash letter
    exercise_positions = []
    for m in re.finditer(r'(?m)^.*EXERCISE[\s\-–A-Za-z]*\s*$', text):
        exercise_positions.append(m.end())
    if not exercise_positions:
        return []
    # Find ANSWERS and SOLUTIONS markers (allowing leading/trailing junk)
    answer_positions = []
    for m in re.finditer(r'(?m)^.*ANSWERS\s*$', text):
        answer_positions.append(m.end())
    sol_positions = []
    for m in re.finditer(r'(?m)^.*SOLUTIONS\s*$', text):
        sol_positions.append(m.end())
    for i, ep in enumerate(exercise_positions):
        end = len(text)
        if i + 1 < len(exercise_positions):
            end = min(end, exercise_positions[i + 1])
        for ap in answer_positions:
            if ap > ep:
                end = min(end, ap)
                break
        for sp in sol_positions:
            if sp > ep:
                end = min(end, sp)
                break
        section_text = text[ep:end]
        sections.append(section_text)
    return sections


def parse_chapter(num, title, section):
    path = os.path.join(IN_DIR, f'ch{num:02d}.txt')
    with open(path, 'r', encoding='utf-8') as f:
        text = f.read()
    # Clean common headers
    text = re.sub(r'(?m)^\s*QUANTITATIVE APTITUDE\s*$', '', text)
    text = re.sub(r'(?m)^\s*\d{1,4}\s*$', '', text)
    # Remove chapter title header at top of file (first line often is "N Title" or just "Title")
    title_upper = title.upper()
    text = re.sub(r'(?m)^\s*\d*\s*' + re.escape(title_upper) + r'\s*\d*\s*$', '', text)
    text = re.sub(r'\n{3,}', '\n\n', text)
    
    # Theory
    theory_text = extract_theory_section(text)
    theory_text = clean_text(theory_text)
    if len(theory_text) > 8000:
        theory_text = theory_text[:8000] + '\n...'
    
    # Formulas
    formulas = parse_formulas(theory_text)
    
    # Solved examples
    solved_text = extract_solved_section(text)
    examples = parse_solved_examples(solved_text)
    
    # Exercise questions (from ALL exercise sections)
    exercise_sections = extract_all_exercise_sections(text)
    all_questions = []
    seen_qnums = set()
    for sec in exercise_sections:
        qs = parse_exercise_questions(sec)
        for q in qs:
            if q['num'] not in seen_qnums:
                all_questions.append(q)
                seen_qnums.add(q['num'])
    
    # ALL answers from entire chapter
    answers = parse_all_answers(text)
    
    # Attach answers to questions
    for q in all_questions:
        q['answer'] = answers.get(q['num'])
    
    return {
        'num': num,
        'title': title,
        'section': section,
        'theory': theory_text,
        'formulas': formulas,
        'solved_examples': examples[:30],
        'exercise_questions': all_questions[:80],
        'total_examples_parsed': len(examples),
        'total_questions_parsed': len(all_questions),
        'total_answered': sum(1 for q in all_questions if q.get('answer')),
    }


def main():
    all_summary = []
    for num, title, section in CHAPTERS:
        print(f"Parsing chapter {num}: {title}...")
        try:
            data = parse_chapter(num, title, section)
            with open(os.path.join(OUT_DIR, f'ch{num:02d}.json'), 'w', encoding='utf-8') as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
            all_summary.append({
                'num': num, 'title': title, 'section': section,
                'formulas': len(data['formulas']),
                'examples': len(data['solved_examples']),
                'questions': len(data['exercise_questions']),
                'answered': data['total_answered'],
            })
            print(f"  formulas={len(data['formulas'])}, examples={len(data['solved_examples'])}, "
                  f"questions={len(data['exercise_questions'])}, answered={data['total_answered']}")
        except Exception as e:
            print(f"  ERROR: {e}")
            import traceback
            traceback.print_exc()
    
    with open(os.path.join(OUT_DIR, '_summary.json'), 'w', encoding='utf-8') as f:
        json.dump(all_summary, f, ensure_ascii=False, indent=2)
    print("\n=== SUMMARY ===")
    for c in all_summary:
        print(f"  Ch{c['num']:02d} {c['title']}: F={c['formulas']} E={c['examples']} Q={c['questions']} A={c['answered']}")


if __name__ == '__main__':
    main()
