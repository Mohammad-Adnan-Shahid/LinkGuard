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
    # Keep deleting index heading_idx + 1 until the next paragraph matches our target next_heading
    while True:
        next_p = doc.paragraphs[heading_idx + 1]
        if next_heading_search in next_p.text:
            break
        delete_paragraph(next_p)
        
    # Insert new content
    next_p = doc.paragraphs[heading_idx + 1] # This is now the target next heading
    for text in content_list:
        new_p = next_p.insert_paragraph_before(style="Normal")
        add_formatted_text(new_p, text)
        
    print(f"Successfully filled section '{heading_text}'.")
    return True

# Load document
doc_path = r"d:\Information_project\linkguard\Project Report 01.docx"
doc = docx.Document(doc_path)

print("Starting clean and pristine rewrite of docx sections...")

# 1. Title verification
for p in doc.paragraphs:
    if "Provide a clear" in p.text:
        p.text = ""
        add_formatted_text(p, "LinkGuard: Advanced Heuristic-Based Phishing and Malicious Link Detection System")
        break

# 2. Group Members Section
members_content = [
    "1. Muhammad Adnan - BS Computer Science / Software Engineering",
    "2. Naila - BS Computer Science / Software Engineering",
    "3. Arooj - BS Computer Science / Software Engineering"
]
clean_and_fill_section(doc, "Group Members", "Summary of the Project", members_content)

# 3. Summary of the Project Section (Precise next.js/C++ mapping)
summary_content = [
    "**LinkGuard** is an advanced cyber security application designed to protect system networks and end-users from malicious URLs, phishing portals, and security threats. The core application implements a high-performance heuristic analyzer engine that processes three input sources: raw text, uploaded documents (extracting from PDF and DOCX formats), and webpage URLs (scraping hyperlinks in real-time). To ensure complete academic and logic alignment, this project is structured using clean C++ Object-Oriented Programming (OOP) concepts, modeling the exact logic of the active Next.js/TypeScript application:",
    "**1. Caesar Cipher Security Module (AuthManager & CaesarCipher Classes):**",
    "Reflecting the project's user access system, the C++ architecture implements a secure user database. Credentials (username and password) are protected using a Caesar Cipher encryption wrapper class (**CaesarCipher**).",
    "- The **CaesarCipher** class encapsulates the encryption shift key (defaulting to 7) as a private variable. It exposes public **encrypt(string)** and **decrypt(string)** methods, which process character array arrays and dynamically shift alphabetic characters while leaving symbols, '@', and '.' unmutated.",
    "- The **AuthManager** class coordinates user authentication. It reads/writes encrypted credentials from/to a local data file (**users.txt**) using C++ standard file streams (**std::ifstream** / **std::ofstream**), comparing the decrypted values at login.",
    "**2. Polymorphic Scanning Engine (Scanner Base & Specialized Scanner Classes):**",
    "- **Abstraction**: An abstract base class **Scanner** is defined to encapsulate the universal scanning interface: **virtual void scan() = 0** and **virtual void generateReport() = 0**.",
    "- **Inheritance**: Three distinct scanner classes inherit from the parent **Scanner** class to specialize in parsing specific threat sources:",
    "  1. **TextScanner**: Extracts and scans URLs from raw text inputs using Regular Expressions (**std::regex**).",
    "  2. **DocumentScanner**: Simulates the extraction of text from DOCX/PDF files, handling file buffers and identifying link streams.",
    "  3. **WebpageScanner**: Simulates webpage HTML scraping, searching for links within HTML anchors (`<a href>`) and extracting script links.",
    "- **Polymorphism**: The main program utilizes a pointer to the base class **Scanner* **. At runtime, the system dynamically binds the pointer to a **TextScanner**, **DocumentScanner**, or **WebpageScanner** instance depending on the user's scan mode, executing the overridden virtual **scan()** function.",
    "**3. Heuristic Phishing Rules and Scoring Engine (LinkAnalyzer Class):**",
    "The scanning engine routes extracted URLs to the **LinkAnalyzer** class, which encapsulates the heuristics logic from the active codebase. It scores links from 0 to 100 based on several threat weights:",
    "- **Whitelists Checking**: Matches URLs against a list of verified safe domains (e.g. google.com, github.com) and overrides any risk penalty to 0.",
    "- **High-Risk TLD Detection**: Adds a +25 penalty if the link uses a suspicious top-level domain (e.g. .xyz, .tk, .top, .pw).",
    "- **Brand Spoofing Detection**: Scans subdomains and hostnames for deceptive brand keywords (e.g. 'paypal', 'metamask', 'secure', 'login') adding a +45 penalty.",
    "- **Punycode/Homograph attack**: Checks for the 'xn--' prefix to identify domain spoofing (+50 penalty).",
    "- **IP Domains & Nested Levels**: Checks if raw IP addresses are used as hosts (+40 penalty) and counts nesting subdomains (+20 penalty if levels > 3)."
]
clean_and_fill_section(doc, "Summary of the Project", "Expected Outcomes", summary_content)

# 4. Expected Outcomes Section
outcomes_content = [
    "Upon full execution, the LinkGuard system is designed to deliver several robust outcomes, demonstrating technical proficiency in computer programming and security principles:",
    "**1. Functional System Outcomes:**",
    "- **Robust Heuristic Detection**: A functioning C++ console prototype and Next.js web application that successfully classifies links as **Safe**, **Suspicious**, or **Dangerous** using advanced heuristics.",
    "- **Secure File-Based User Database**: Encrypted local user accounts protected by a customized Caesar Cipher logic module, preventing plain-text credential leaks.",
    "- **Multi-Channel Parsing**: Reliable extraction of hyperlinks from unstructured texts, documents, and webpage markups.",
    "- **Actionable Threat Diagnostics**: Clear and concise reports listing exactly why a URL was marked as risky (e.g., brand-jacking keyword detected, unencrypted protocol used).",
    "**2. Educational and OOP Principles Learning Outcomes:**",
    "- **Dynamic Polymorphism**: Demonstrated execution of dynamic binding in C++ using pure virtual functions, base pointers, and derived classes.",
    "- **Strict Encapsulation**: Maintaining a highly secure architecture where raw threat rules, keys, and session records are private, exposed only through strict, controlled interface APIs.",
    "- **Robust Exception Handling**: Writing robust parsing routines using **try-catch** blocks to prevent crashes when processing malformed URLs, empty files, or corrupted user credential registers."
]
clean_and_fill_section(doc, "Expected Outcomes", "Project Roadmap", outcomes_content)

# 5. Project Roadmap Section
roadmap_content = [
    "The project is structured across a disciplined 12-week schedule split into five phases:",
    "**Phase 1: Threat Analysis & Cryptographic Design (Weeks 1-2)**",
    "- Analyze real-world phishing vectors and determine heuristic weights for TLDs, Punycode, and brand keywords.",
    "- Implement the core **CaesarCipher** class and write unit tests to ensure encryption and decryption consistency.",
    "**Phase 2: Abstract Modeling & OOP Class Architecture (Weeks 3-4)**",
    "- Map the overall UML structure of the codebase.",
    "- Declare the abstract base class **Scanner** and code the interface protocols.",
    "- Establish the concrete inheritance patterns for **TextScanner**, **DocumentScanner**, and **WebpageScanner**.",
    "**Phase 3: Scanning & File Stream Coding (Weeks 5-8)**",
    "- Write the string search and regular expression routing routines for URL extraction in **TextScanner**.",
    "- Implement the file reading streams (**std::ifstream**) to read raw inputs and credentials, integrating the **AuthManager** authentication logic.",
    "- Implement the heuristic score evaluation engine in **LinkAnalyzer**, writing domain checkers and whitelist rules.",
    "**Phase 4: Heuristic Tuning & Exception Debugging (Weeks 9-10)**",
    "- Feed the scanner with a database of verified malicious and safe URLs, adjusting scoring weights to maximize detection accuracy and eliminate false positives.",
    "- Implement **try-catch** exception handling blocks for malformed domain names, null pointers, and missing database files.",
    "**Phase 5: Documentation, UI Finalization & Presentation (Weeks 11-12)**",
    "- Complete the system architecture documentation, class charts, and user guide.",
    "- Package and compile the final application bundles (C++ engine and Next.js visual dashboard), preparing the demonstration slides."
]
clean_and_fill_section(doc, "Project Roadmap", "Learning from the Project", roadmap_content)

# 6. Learning from the Project Section
learning_content = [
    "Building the LinkGuard platform provides critical technical, diagnostic, and professional learnings:",
    "**1. Advanced Technical Skills in C++:**",
    "- **Object-Oriented Programming (OOP) Mastery**: Hand-on experience building multi-tiered class systems utilizing abstract base structures, specialized child components, and dynamic binding.",
    "- **Advanced String Parsing and Regular Expressions**: Applying C++ **std::regex** patterns to scrape text blocks and isolate specific protocols, subdomains, and pathways.",
    "- **File I/O Streams**: Designing standard file processing models (**std::ifstream** / **std::ofstream**) to build persistent storage databases for credentials and analysis logs.",
    "- **Basic Cryptography and Data Masking**: Practical understanding of data safety and character-shifting cryptography by coding the **CaesarCipher** class.",
    "**2. Algorithmic and Analytical Problem-Solving:**",
    "- Designing a mathematical risk-assessment model by balancing individual threat indicator weights (e.g. suspicious TLD vs brand-jack keyword) into a unified risk status.",
    "- Writing robust defensive code that intercepts invalid data inputs, handling failures gracefully using try-catch blocks to prevent operational crashes.",
    "**3. Modern Software Engineering and Team Collaboration:**",
    "- Coordinating development phases, tracking requirements, and using version control systems (Git) to merge code blocks smoothly.",
    "- Implementing systematic testing methodologies to validate the heuristic engine's performance against real threat scenarios."
]
clean_and_fill_section(doc, "Learning from the Project", "Supervisor", learning_content)

# Save modified document
doc.save(doc_path)
print("Prinstine document saved.")

# Convert to PDF
from docx2pdf import convert
pdf_path = r"d:\Information_project\linkguard\Project Report 01.pdf"
print("Converting pristine DOCX to PDF...")
try:
    convert(doc_path, pdf_path)
    print("Prinstine PDF saved successfully!")
except Exception as e:
    print(f"Conversion warning: {e}")
