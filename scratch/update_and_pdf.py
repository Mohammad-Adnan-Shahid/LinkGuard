import docx
from docx2pdf import convert

def format_run(run, bold=False, font_name="Times New Roman"):
    run.font.name = font_name
    if bold:
        run.bold = True

def add_formatted_text(paragraph, text, font_name="Times New Roman"):
    parts = text.split("**")
    is_bold = False
    for part in parts:
        if part:
            run = paragraph.add_run(part)
            format_run(run, bold=is_bold, font_name=font_name)
        is_bold = not is_bold

def delete_paragraph(paragraph):
    p = paragraph._element
    p.getparent().remove(p)

doc_path = r"d:\Information_project\linkguard\Project Report 01.docx"
pdf_path = r"d:\Information_project\linkguard\Project Report 01.pdf"

doc = docx.Document(doc_path)

# Find Group Members heading index
heading_idx = -1
summary_idx = -1

for idx, p in enumerate(doc.paragraphs):
    if p.text.strip() == "Group Members":
        heading_idx = idx
    elif p.text.strip() == "Summary of the Project":
        summary_idx = idx
        break

print(f"Heading index: {heading_idx}, Summary index: {summary_idx}")

if heading_idx != -1 and summary_idx != -1:
    # Delete paragraphs between heading and summary (exclusive)
    # We delete from index heading_idx + 1 up to summary_idx.
    # Note: as we delete, the indices of subsequent paragraphs shift.
    # So we can keep deleting the paragraph at index heading_idx + 1 until the next paragraph is "Summary of the Project".
    while True:
        next_p = doc.paragraphs[heading_idx + 1]
        if next_p.text.strip() == "Summary of the Project":
            break
        print(f"Deleting paragraph: '{next_p.text}'")
        delete_paragraph(next_p)
    
    # Now, insert the three new group members BEFORE the Summary of the Project paragraph
    summary_p = doc.paragraphs[heading_idx + 1] # Since we deleted the in-between ones, summary is now immediately after
    
    members = [
        "1. Muhammad Adnan - BS Computer Science / Software Engineering",
        "2. Naila - BS Computer Science / Software Engineering",
        "3. Arooj - BS Computer Science / Software Engineering"
    ]
    
    for member in members:
        new_p = summary_p.insert_paragraph_before(style="Normal")
        add_formatted_text(new_p, member)
        print(f"Added member: {member}")

    # Save docx
    doc.save(doc_path)
    print("DOCX updated with new names.")
    
    # Convert to PDF
    print("Converting DOCX to PDF...")
    convert(doc_path, pdf_path)
    print("PDF conversion completed!")

else:
    print("Error: Could not locate headings.")
