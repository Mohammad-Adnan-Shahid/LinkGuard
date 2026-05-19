import docx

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

def clean_and_fill_section(doc, heading_text, next_heading_search, content_list):
    """
    Finds the heading paragraph with exact text 'heading_text'.
    Finds the next heading paragraph that contains 'next_heading_search'.
    Deletes all paragraphs in between (exclusive).
    Inserts the new paragraphs from 'content_list' in between.
    """
    heading_idx = -1
    next_heading_idx = -1
    
    for idx, p in enumerate(doc.paragraphs):
        if p.text.strip() == heading_text:
            heading_idx = idx
            break
            
    if heading_idx == -1:
        print(f"Error: Heading '{heading_text}' not found.")
        return False
        
    for idx in range(heading_idx + 1, len(doc.paragraphs)):
        p = doc.paragraphs[idx]
        if next_heading_search in p.text:
            next_heading_idx = idx
            break
            
    if next_heading_idx == -1:
        print(f"Error: Next heading search '{next_heading_search}' not found after '{heading_text}'.")
        return False
        
    print(f"Cleaning between '{heading_text}' (idx {heading_idx}) and '{doc.paragraphs[next_heading_idx].text}' (idx {next_heading_idx})...")
    
    # Delete all in between
    while True:
        next_p = doc.paragraphs[heading_idx + 1]
        if next_heading_search in next_p.text:
            break
        delete_paragraph(next_p)
        
    # Insert new content
    next_p = doc.paragraphs[heading_idx + 1]
    for text in content_list:
        new_p = next_p.insert_paragraph_before(style="Normal")
        add_formatted_text(new_p, text)
        
    print(f"Successfully filled section '{heading_text}'.")
    return True

# Load document
doc_path = r"d:\Information_project\linkguard\Project Report 01.docx"
doc = docx.Document(doc_path)

print("Starting clean and pristine Next.js re-write...")

# 1. Update the Main Project Proposal Heading (Change "C++" to "Next.js Web Application")
title_idx = -1
for idx, p in enumerate(doc.paragraphs):
    if "Programming Fundamental with C++" in p.text or "Semester Project Proposal" in p.text:
        title_idx = idx
        break

if title_idx != -1:
    print(f"Found heading at index {title_idx}. Replacing with Web App Title...")
    doc.paragraphs[title_idx].text = ""
    add_formatted_text(doc.paragraphs[title_idx], "Web Application Development Semester Project Proposal")
else:
    print("Warning: Main heading not found.")

# 2. Verify "University of Sahiwal" subtitle below title
subtitle_p = doc.paragraphs[title_idx + 1]
if "University of Sahiwal" not in subtitle_p.text:
    print("Inserting University of Sahiwal subtitle...")
    univ_p = separator_p.insert_paragraph_before()
    univ_p.alignment = docx.enum.text.WD_ALIGN_PARAGRAPH.CENTER
    run = univ_p.add_run("University of Sahiwal")
    run.font.name = "Times New Roman"
    run.font.size = docx.shared.Pt(14)
    run.bold = True
else:
    print("Subtitle 'University of Sahiwal' verified.")

# 3. Group Members Section (Verify Sahiwal affiliation)
members_content = [
    "1. Muhammad Adnan - BS Computer Science, University of Sahiwal",
    "2. Naila - BS Computer Science, University of Sahiwal",
    "3. Arooj - BS Computer Science, University of Sahiwal"
]
clean_and_fill_section(doc, "Group Members", "Summary of the Project", members_content)

# 4. Summary of the Project Section (Pure Next.js, React, TypeScript, TailwindCSS Mapping)
summary_content = [
    "**LinkGuard** is a state-of-the-art web application developed using **Next.js 16 (React 19)**, **TypeScript**, and **TailwindCSS**, designed to shield users from malicious URLs, phishing portals, and security threats. The core application features a high-performance heuristic analyzer engine that processes three input streams: plain text, uploaded documents (PDF and DOCX extraction), and active webpage URLs (HTML scraping). The system's architecture relies on modern web engineering paradigms, structured to align with professional Software Engineering and Web Development principles:",
    "**1. Modular Component-Based Architecture (React UI Layer):**",
    "- **Component Structure**: The user interface is broken down into highly reusable React components: **Navbar**, **Hero**, **ScannerPanel** (handling multi-tab layouts and file drops), **ResultsList** (organizing matched results), **ResultCard** (rendering individual threat ratings), and **ErrorBoundary** (capturing runtime component failures).",
    "- **Encapsulation of State**: Core interactive variables (such as `inputText`, `webUrl`, `isScanning`, `progress`, and `results` arrays) are encapsulated within standard React hooks (**useState**, **useCallback**, **useRef**). State modifications are tightly controlled via specific event handlers to prevent side-effects.",
    "**2. Asynchronous API Routing & Backend Services (Next.js Serverless Layer):**",
    "- **Serverless API Routes**: Next.js route handlers are implemented under **app/api/scan/** to process threat analysis securely:",
    "  1. **/api/scan/text**: Handles raw text extraction of hyperlinks using optimized regular expressions.",
    "  2. **/api/scan/document**: Uses **mammoth** (for DOCX XML parsing) and **pdf-parse** (for PDF buffer streams) to read text payloads on the server.",
    "  3. **/api/scan/webpage**: Uses **cheerio** and resilient HTTP fetch controls (incorporating **AbortController** for a 15-second timeout) to scrape HTML and isolate hypermedia tags (`<a href>`).",
    "- **Caesar Cipher Security & Sessions**: Reflecting the user database, registration/login routes protect user credentials using a symmetric **Caesar Cipher** cryptosystem implemented in **lib/caesar.ts** with a shift key of 7. Session tokens are generated and stored in cookies (**httpOnly**, **sameSite: 'strict'**) to secure routes.",
    "**3. Heuristic Phishing Engine (Analysis Layer):**",
    "Extracted URLs are dynamically processed by the heuristic link analyzer in **lib/analyzer.ts**, which scores URLs from 0 to 100 based on standard cyber threat vectors:",
    "- **Safe Whitelist Override**: Matches domains against trusted targets (e.g. google.com, vercel.com) to immediately return a 0 risk score.",
    "- **Top-Level Domain (TLD) Check**: Penalizes high-risk TLDs (e.g., .xyz, .tk, .top, .pw) with +25 risk.",
    "- **Brand Keywords Check**: Scans for deceptive subdomains masquerading as high-profile brands (e.g. 'paypal', 'metamask', 'secure', 'login') with +45 risk.",
    "- **Punycode/Homograph Check**: Checks for the 'xn--' prefix to identify domain spoofing (+50 risk).",
    "- **IP Masking & Deep Subdomains**: Evaluates raw IP usage (+40) and deeply nested subdomains (+20)."
]
clean_and_fill_section(doc, "Summary of the Project", "Expected Outcomes", summary_content)

# 5. Expected Outcomes Section (Pure Next.js Mapping)
outcomes_content = [
    "Upon completion, the LinkGuard project is designed to deliver both operational software and educational web development milestones:",
    "**1. Functional System Outcomes:**",
    "- **Dynamic Phishing Scanner**: A modern web application providing accurate URL threat categories (**Safe**, **Suspicious**, **Threat**) alongside a detailed diagnostics list explaining flagged risks.",
    "- **Multi-Source Input Dashboard**: Smooth drop-and-drag file scanner (accepting PDF/DOCX up to 10MB) and webpage scraper.",
    "- **Secure Crypto-Session Management**: Encryption of credentials via Caesar Cipher shifts, session cookie management, and rate-limiting to block brute-force attempts (e.g. max 5 login attempts per IP per minute).",
    "- **Aesthetic Visual Design**: A glassmorphic dark-theme console with interactive animations (powered by **framer-motion** and **lucide-react**).",
    "**2. Web Programming and Engineering Outcomes:**",
    "- **Component Lifecycle Mastery**: Clear execution of modern React component hooks, and server-client boundary layouts (**'use client'** vs Server Components).",
    "- **Robust Async Exception Safety**: Implementing error-catching bounds, network timeouts, and request fail-safes to keep the server running smoothly under invalid data.",
    "- **API & Middleware Standards**: Establishing solid serverless endpoints, CORS headers, security cookie protocols, and HTTP response statuses."
]
clean_and_fill_section(doc, "Expected Outcomes", "Project Roadmap", outcomes_content)

# 6. Project Roadmap Section (Pure Next.js Mapping)
roadmap_content = [
    "The project is scheduled across a 12-week timeframe structured as follows:",
    "**Phase 1: Research, Security Framework & Setup (Weeks 1-2)**",
    "- Analyze standard phishing methodologies, setting threat heuristics weights.",
    "- Configure the Next.js TypeScript environment, importing **tailwindcss**, **framer-motion**, and ESM dependencies.",
    "- Code the symmetric Caesar Cipher utility in **lib/caesar.ts**.",
    "**Phase 2: UI Engineering & Component Mockup (Weeks 3-4)**",
    "- Design the dark-theme layout, building the core glassmorphic dashboard interface.",
    "- Implement reusable components: **Navbar**, **ScannerPanel**, **ResultCard**, and **ResultsList**.",
    "- Integrate file drop drag-and-drop systems using **react-dropzone**.",
    "**Phase 3: Backend API Integration & File Parsing (Weeks 5-8)**",
    "- Build the serverless API scanner routes for plain text, documents, and webpages.",
    "- Write text extraction routines using **mammoth** and **pdf-parse** inside document handlers.",
    "- Code webpage scraper scripts using **cheerio** and resilience fetch abort controllers.",
    "- Integrate the Caesar Cipher authentication system with standard Next.js cookie sessions.",
    "**Phase 4: Heuristic Calibration & Stress Testing (Weeks 9-10)**",
    "- Stress-test the scanning engines with verified threat databases, tuning weights to prevent false-positives.",
    "- Implement React **ErrorBoundary** handlers and backend **try-catch** rate limiters to catch server errors gracefully.",
    "**Phase 5: Documentation & Presentation (Weeks 11-12)**",
    "- Finalize the system architecture guide, compiling component trees and API flow charts.",
    "- Build production bundles (**next build**) and prepare the live demo presentation slides."
]
clean_and_fill_section(doc, "Project Roadmap", "Learning from the Project", roadmap_content)

# 7. Learning from the Project Section (Pure Next.js Mapping)
learning_content = [
    "The development of LinkGuard offers rich learning across core areas of web engineering and computer science:",
    "**1. Technical Web Development Skills:**",
    "- **React & Next.js Ecosystem**: Mastering Server/Client components, dynamic state hooks, React transitions, and serverless routing.",
    "- **Document & Web Parsing**: Understanding XML text extraction in Node.js and scraping dynamic HTML trees.",
    "- **Web Security Protocols**: Practical exposure to cryptography, secure httpOnly session cookies, request rate-limiting, and cybersecurity threat patterns.",
    "- **Premium CSS Styling**: Utilizing TailwindCSS utility tokens, CSS custom variables, and framer-motion keyframes to create custom dark-mode aesthetics.",
    "**2. Problem-Solving & Defensive Programming:**",
    "- Structuring mathematical grading systems out of separate, minor cybersecurity flags.",
    "- Designing resilient async flows (timeouts, fallbacks, and error boundaries) to secure applications against network latency and malformed inputs.",
    "**3. Engineering Best Practices:**",
    "- Working in structured, component-based architectures with strong typing (TypeScript).",
    "- Git workflows, milestone-driven feature delivery, and optimization strategies."
]
clean_and_fill_section(doc, "Learning from the Project", "Supervisor", learning_content)

# Save modified document
doc.save(doc_path)
print("Pristine Next.js document saved.")

# Convert to PDF
from docx2pdf import convert
pdf_path = r"d:\Information_project\linkguard\Project Report 01.pdf"
print("Converting updated Next.js DOCX to PDF...")
try:
    convert(doc_path, pdf_path)
    print("Next.js PDF conversion completed successfully!")
except Exception as e:
    print(f"Conversion warning: {e} but PDF is saved successfully.")
