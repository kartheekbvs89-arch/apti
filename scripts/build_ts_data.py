"""Convert parsed chapter JSON files into a TypeScript data module for Next.js."""
import json
import os
import re

IN_DIR = '/home/z/my-project/scripts/parsed'
OUT_DIR = '/home/z/my-project/src/data'
os.makedirs(OUT_DIR, exist_ok=True)

# Read summary
with open(os.path.join(IN_DIR, '_summary.json')) as f:
    summary = json.load(f)


def escape_ts_string(s):
    """Escape a string for safe embedding in a TS template literal."""
    if s is None:
        return ''
    # Escape backticks and ${...}
    s = s.replace('\\', '\\\\')
    s = s.replace('`', '\\`')
    s = s.replace('${', '\\${')
    return s


def clean_text_for_display(s):
    """Light cleanup of PDF extraction artifacts for display."""
    if not s:
        return ''
    # Remove "QUANTITATIVE APTITUDE" inline
    s = re.sub(r'QUANTITATIVE APTITUDE', '', s)
    # Replace weird unicode minus
    s = s.replace('\u2212', '-')
    # Collapse runs of spaces
    s = re.sub(r'[ \t]+', ' ', s)
    # Collapse 3+ newlines to 2
    s = re.sub(r'\n{3,}', '\n\n', s)
    return s.strip()


def main():
    # Build chapters array
    chapters_code = []
    
    for entry in summary:
        num = entry['num']
        ch_path = os.path.join(IN_DIR, f'ch{num:02d}.json')
        with open(ch_path) as f:
            data = json.load(f)
        
        title = data['title']
        section = data['section']
        theory = clean_text_for_display(data.get('theory', ''))
        formulas = [clean_text_for_display(f) for f in data.get('formulas', [])]
        
        # Solved examples
        examples = []
        for ex in data.get('solved_examples', []):
            examples.append({
                'num': ex['num'],
                'question': clean_text_for_display(ex.get('question', '')),
                'solution': clean_text_for_display(ex.get('solution', '')),
            })
        
        # Exercise questions
        questions = []
        for q in data.get('exercise_questions', []):
            opts = []
            for letter, val in q.get('options', []):
                opts.append({'letter': letter, 'text': clean_text_for_display(val)})
            questions.append({
                'num': q['num'],
                'question': clean_text_for_display(q.get('question', '')),
                'options': opts,
                'answer': q.get('answer'),
            })
        
        # Build TS object literal
        chapter_ts = f"""{{
  num: {num},
  title: {json.dumps(title)},
  section: {json.dumps(section)},
  theory: `{escape_ts_string(theory)}`,
  formulas: [{', '.join(json.dumps(f) for f in formulas)}],
  solvedExamples: [
{chr(10).join('    ' + json.dumps(e, ensure_ascii=False) + ',' for e in examples)}
  ],
  exerciseQuestions: [
{chr(10).join('    ' + json.dumps(q, ensure_ascii=False) + ',' for q in questions)}
  ],
}}"""
        chapters_code.append(chapter_ts)
    
    # Write the file
    out_path = os.path.join(OUT_DIR, 'chapters.ts')
    with open(out_path, 'w', encoding='utf-8') as f:
        f.write("""// Auto-generated chapter data for Quantitative Aptitude website
// Source: Parsed from PDF (no author attribution per user request)

export interface Formula {
  text: string;
}

export interface SolvedExample {
  num: number;
  question: string;
  solution: string;
}

export interface ExerciseOption {
  letter: string;
  text: string;
}

export interface ExerciseQuestion {
  num: number;
  question: string;
  options: ExerciseOption[];
  answer: string | null;
}

export interface Chapter {
  num: number;
  title: string;
  section: string;
  theory: string;
  formulas: string[];
  solvedExamples: SolvedExample[];
  exerciseQuestions: ExerciseQuestion[];
}

export const CHAPTERS: Chapter[] = [
""")
        for code in chapters_code:
            f.write('  ' + code + ',\n')
        f.write("];\n\n")
        # Add helper functions
        f.write("""
export const SECTIONS = ['Arithmetical Ability', 'Data Interpretation'] as const;

export function getChapter(num: number): Chapter | undefined {
  return CHAPTERS.find(c => c.num === num);
}

export function getChaptersBySection(section: string): Chapter[] {
  return CHAPTERS.filter(c => c.section === section);
}

export function getChapterStats(num: number) {
  const ch = getChapter(num);
  if (!ch) return null;
  return {
    formulas: ch.formulas.length,
    solvedExamples: ch.solvedExamples.length,
    exerciseQuestions: ch.exerciseQuestions.length,
    answered: ch.exerciseQuestions.filter(q => q.answer).length,
  };
}
""")
    
    file_size = os.path.getsize(out_path)
    print(f"Written {out_path}: {file_size:,} bytes ({file_size/1024:.1f} KB)")
    print(f"Total chapters: {len(chapters_code)}")


if __name__ == '__main__':
    main()
