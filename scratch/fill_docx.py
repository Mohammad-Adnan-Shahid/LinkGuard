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

def replace_paragraph_with_multiple(doc, target_p, content_list, style="Normal"):
    """
    Replaces a target paragraph with a list of strings.
    Each string in content_list represents a new paragraph.
    Bold text can be denoted by **bold text**.
    """
    for text in content_list:
        new_p = target_p.insert_paragraph_before(style=style)
        add_formatted_text(new_p, text)
    delete_paragraph(target_p)

# Load document
doc_path = r"d:\Information_project\linkguard\Project Report 01.docx"
doc = docx.Document(doc_path)

print("Starting replacement...")

# 1. Replace Project Title
p_title = None
for p in doc.paragraphs:
    if "Provide a clear and concise title" in p.text:
        p_title = p
        break

if p_title:
    print("Found Title paragraph. Replacing...")
    p_title.text = ""
    add_formatted_text(p_title, "LinkGuard: Advanced Heuristic-Based Phishing and Malicious Link Detection System")
else:
    print("Warning: Title paragraph not found by content match.")

# 2. Replace Group Members
p_members = None
for p in doc.paragraphs:
    if "1. [Student Name] - [Roll Number]" in p.text:
        p_members = p
        break

if p_members:
    print("Found Group Members paragraph. Replacing...")
    members_content = [
        "1. Student 1: [Enter Name] - Roll No: [Enter Roll No]    BS Computer Science / Software Engineering",
        "2. Student 2: [Enter Name] - Roll No: [Enter Roll No]    BS Computer Science / Software Engineering"
    ]
    replace_paragraph_with_multiple(doc, p_members, members_content)
else:
    print("Warning: Group Members paragraph not found.")

# 3. Replace Summary of the Project
p_summary = None
for p in doc.paragraphs:
    if "Provide a brief but detailed overview" in p.text:
        p_summary = p
        break

if p_summary:
    print("Found Summary paragraph. Replacing...")
    summary_content = [
        "**LinkGuard** is an advanced cybersecurity intelligence application designed to protect users from malicious web addresses, credential harvesting pages, and phishing schemes. In the modern web ecosystem, malicious URLs are the primary attack vector for credential theft, identity fraud, and ransomware deployment. LinkGuard addresses this issue by providing a comprehensive, multi-input threat scanner that operates in real-time on three source categories: raw text/URLs, uploaded documents (PDF and DOCX formats), and scraped live webpages.",
        "From an architectural standpoint, the system relies on a high-performance heuristic analyzer engine. To fulfill the strict academic Object-Oriented Programming (OOP) requirements of the Programming Fundamentals course, the system's logic is designed using standard C++ OOP principles:",
        "1. **Abstraction**: A base **Scanner** abstraction is declared to define the primary interface **scan(string source)** and **generateReport()**.",
        "2. **Encapsulation**: Critical analysis metrics, including the **riskScore** (0 to 100), arrays of dangerous top-level domains (TLDs), lists of brand keywords (e.g., 'paypal', 'metamask', 'secure'), and custom rule weights, are encapsulated safely within the scanner classes as private fields, exposed only through safe public getters and setters.",
        "3. **Inheritance**: The core abstract class **Scanner** serves as a parent to three specialized derived classes: **TextScanner** (parsing raw text inputs), **DocumentScanner** (utilizing file-reading streams to extract text from files), and **WebpageScanner** (pulling text from web HTML sources).",
        "4. **Polymorphism**: The **scan** method is overridden polymorphically in each derived class to execute specialized logic (e.g., regex extracting for raw text, file streams for documents, and HTTP requests for webpages).",
        "**Key Features and Heuristic Rules:**",
        "- **Top-Level Domain (TLD) Analysis**: Flags domains ending in high-risk TLDs (e.g., .xyz, .tk, .ml, .ga, .cf, .top, .pw).",
        "- **Homograph Attack Detector**: Detects Punycode spoofing attempts (checking for the 'xn--' prefix).",
        "- **Brand Name Spoofing Check**: Flags deceptive subdomains containing high-profile brands (e.g., 'paypal-secure-verify.com').",
        "- **IP Domain Flagging**: Flags raw IPv4 addresses used as domains to mask malicious servers.",
        "- **Deep Nesting Check**: Flags subdomains nested past three levels (a common obfuscation technique).",
        "- **Protocol Evaluation**: Identifies unencrypted HTTP links, adding risk penalties for non-secure channels."
    ]
    replace_paragraph_with_multiple(doc, p_summary, summary_content)
else:
    print("Warning: Summary paragraph not found.")

# 4. Replace Expected Outcomes
p_outcomes = None
for p in doc.paragraphs:
    if "Describe what the project aims to achieve upon completion" in p.text:
        p_outcomes = p
        break

if p_outcomes:
    print("Found Expected Outcomes paragraph. Replacing...")
    outcomes_content = [
        "Upon full completion, the LinkGuard system is designed to deliver both functional software deliverables and educational milestones:",
        "**1. Functional and System Deliverables:**",
        "- **Multi-Source Link Analysis**: A robust scanner that accepts text, PDF/DOCX files, and webpages, extracts all embedded hyperlinks, and runs them through a heuristic threat engine.",
        "- **Dynamic Risk Assessment Panel**: A beautifully designed user interface featuring visual risk categorizations ('Safe', 'Risk', 'Threat') along with a detailed diagnostic report listing specific threat vectors found in each URL.",
        "- **Heuristic Engine Accuracy**: An automated analysis scoring engine that successfully identifies phishing variants, homograph spoofing, IP masking, and redirect loops, with a diagnostic reasons list.",
        "- **High-Performance Parsing**: Fast extraction of text from large documents and live websites, using asynchronous workers to prevent interface blockages.",
        "**2. OOP Principles and Educational Outcomes:**",
        "- **Solid Understanding of Class Hierarchies**: Mastery in designing clean class architectures, managing private state fields using getters and setters, and establishing solid parent-child relationships between classes using inheritance.",
        "- **Polymorphic Execution**: Hand-on experience in using virtual methods in C++ to allow runtime determination of which scan logic to execute based on input type.",
        "- **File and String Stream Operations**: Practical proficiency in using C++ file streams (**std::ifstream**), processing external data, parsing complex strings, and applying Regular Expressions (**std::regex**) to isolate pattern matches in massive data streams.",
        "- **Memory Management and Exception Safety**: Building code that is secure against buffer overflows, utilizing standard template library container elements (**std::vector**, **std::string**, **std::set**), and utilizing standard C++ **try-catch** structures to safely handle malformed inputs without crashing the application."
    ]
    replace_paragraph_with_multiple(doc, p_outcomes, outcomes_content)
else:
    print("Warning: Expected Outcomes paragraph not found.")

# 5. Replace Project Roadmap
p_roadmap = None
for p in doc.paragraphs:
    if "A step-by-step timeline of how the project will be completed" in p.text:
        p_roadmap = p
        break

if p_roadmap:
    print("Found Roadmap paragraph. Replacing...")
    roadmap_content = [
        "To ensure systematic execution, the project is structured into five chronological milestones over a 12-week timeframe:",
        "**Phase 1: Project Planning & Requirements Analysis (Weeks 1-2)**",
        "- Analyze threat patterns, standard phishing techniques, and common URL obfuscations.",
        "- Establish the heuristic threat framework, setting risk score metrics and defining weight constants for each suspicious pattern.",
        "- Set up the project directory structure, configuring standard Next.js, TypeScript, and TailwindCSS workspace environments.",
        "**Phase 2: Architectural Design & OOP Class Modeling (Weeks 3-4)**",
        "- Formulate class structures and UML diagrams representing the OOP structure.",
        "- Define the abstract **Scanner** base class and model its derived concrete classes (**TextScanner**, **DocumentScanner**, **WebpageScanner**).",
        "- Define the data model for threat detection arrays (dangerous TLD lists, brand-jacking target keywords, known URL shorteners).",
        "**Phase 3: Core Implementation Phase (Weeks 5-8)**",
        "- Code the regex URL extraction and heuristic scanner logic.",
        "- Implement file parsing capabilities for reading and extracting hyperlink markers from external text and uploaded documents.",
        "- Integrate page scraping algorithms to parse active HTML web payloads.",
        "- Construct the dashboard interface using glassmorphic UI components, real-time scanning loaders, and visual result cards.",
        "**Phase 4: Testing, Heuristic Calibration, and Debugging (Weeks 9-10)**",
        "- Perform comprehensive test suites using known phishing feeds, checking detection rates for homograph, brand-spoofing, and IP-address URLs.",
        "- Calibrate threat score weights to prevent false-positives and ensure genuine safe domains (e.g., google.com) remain flagged as 'safe'.",
        "- Verify asynchronous fetching limits, timeout abort controls (15-second caps), and error boundary UI handling.",
        "**Phase 5: Documentation, Packaging, and Presentation (Weeks 11-12)**",
        "- Finalize the system architecture report, documenting class models, code logic flow, and threat metrics.",
        "- Package code, environment variables, and build configurations.",
        "- Prepare the final slide deck and system demonstration video showing LinkGuard in action, protecting network endpoints."
    ]
    replace_paragraph_with_multiple(doc, p_roadmap, roadmap_content)
else:
    print("Warning: Roadmap paragraph not found.")

# 6. Replace Learning from the Project
p_learning = None
for p in doc.paragraphs:
    if "Students should describe what they expect to learn during this project" in p.text:
        p_learning = p
        break

if p_learning:
    print("Found Learning paragraph. Replacing...")
    learning_content = [
        "The development of LinkGuard provides deep learning experiences across multiple critical domains of software engineering and computer science:",
        "**1. Advanced Technical Skills:**",
        "- **OOP Architecture**: Designing modular and clean code using robust inheritance hierarchies, abstraction barriers, and dynamic polymorphism.",
        "- **String Manipulation and Regular Expressions**: Formulating complex regex queries to capture URLs of varying protocols and sub-domain layers out of unstructured payloads.",
        "- **Data Parsing & File Handling**: Working with external standard template library (STL) containers in C++ (**std::vector**, **std::unordered_set**) and learning how libraries extract content from proprietary file types like DOCX and PDF.",
        "- **Network Security and Heuristic Modeling**: Gaining a baseline academic and practical understanding of cybersecurity threats, homograph attacks, and credential-theft signatures.",
        "**2. Problem-Solving and Critical Analysis:**",
        "- Navigating real-world security challenges and representing logical decisions through mathematical weight configurations (e.g., how to combine separate minor warning signals like HTTP + long URL into a definitive suspicious classification).",
        "- Debugging unexpected failures in web page scraping or document reading and implementing clean fallback states using try-catch blocks.",
        "**3. Collaboration and Software Engineering Practices:**",
        "- Learning Git workflows and utilizing team branch merges, tracking features, and code-reviewing routines.",
        "- Understanding standard development lifecycle stages, shifting focus from initial logic planning to visual presentation and threat calibration.",
        "**4. Time Management and Quality Delivery:**",
        "- Splitting a large-scale project into distinct milestones, tracking progress against strict deadlines, and maintaining code quality under project constraints."
    ]
    replace_paragraph_with_multiple(doc, p_learning, learning_content)
else:
    print("Warning: Learning paragraph not found.")

# Save modified document
output_path = r"d:\Information_project\linkguard\Project Report 01.docx"
doc.save(output_path)
print("Project Report 01.docx successfully filled and saved!")
