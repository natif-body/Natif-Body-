import re

with open('src/pages/BaseAliments.tsx', 'r') as f:
    content = f.read()

bad_syntax = """) : (
        ) : tab === 'sup' ? ("""
good_syntax = """) : tab === 'sup' ? ("""

content = content.replace(bad_syntax, good_syntax)

with open('src/pages/BaseAliments.tsx', 'w') as f:
    f.write(content)
