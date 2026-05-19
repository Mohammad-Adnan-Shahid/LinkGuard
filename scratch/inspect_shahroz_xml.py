import zipfile

doc_path = r"d:\Information_project\linkguard\shahroz.docx"

with zipfile.ZipFile(doc_path) as z:
    for name in z.namelist():
        if name.endswith(".xml") or name.endswith(".rels"):
            try:
                content = z.read(name).decode("utf-8", errors="ignore")
                for keyword in ["riphah", "ripah", "international"]:
                    if keyword in content.lower():
                        print(f"File '{name}' contains '{keyword}'")
            except Exception as e:
                pass
