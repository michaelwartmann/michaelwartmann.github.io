# Aletheia — Living Book reader (private-data preview)
Standalone responsive reader using native web APIs. No tracking, analytics or third-party requests. This branch is a **design prototype** and does not change the homepage or existing password-protected archive.

Open index.html; the empty version asks for a locally generated private aletheia-book.json. Use extract.py with the original published PDF to create the private data and a self-contained HTML preview. Requires PyMuPDF. Do not commit the generated data or HTML with embedded manuscript to this public repo. Existing archive protection must be retained for any published full text. The PDF is the source of truth; check automatic paragraph joins, word hyphenation, quotations, mathematical notation and verse before final release.

Prototype: original illustrations at chapter entry, chapter browser and search, random chapter, reading mode, adjustable font size, saved reading position, local bookmarks, motion that respects reduced-motion preference. German first; translations will be a separate editorial task. No generative video or paid credits used.

Next: validate with user on phone, proofread source extraction, choose final access policy, integrate into encrypted archive without breaking the existing sections. Do not replace work/index.html or work/page.bin as part of this prototype.
