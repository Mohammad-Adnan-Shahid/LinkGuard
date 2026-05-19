import docx

doc = docx.Document(r"d:\Information_project\linkguard\Project Report 01.docx")
print("Total Paragraphs:", len(doc.paragraphs))

for idx, p in enumerate(doc.paragraphs):
    if p.text.strip():
        print(f"\nP{idx} [{p.style.name}]: text='{p.text}'")
        for r_idx, run in enumerate(p.runs):
            print(f"  Run {r_idx}: text='{run.text}', bold={run.bold}, italic={run.italic}, font={run.font.name}")
