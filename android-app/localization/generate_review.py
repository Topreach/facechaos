"""Generate the review-response strings without changing the existing translation catalog."""
from pathlib import Path
import html,json,re
root=Path(__file__).resolve().parents[1]
data=json.loads((root/'localization/review.json').read_text(encoding='utf-8'))
for values in data.values():
    assert len(values)==5 and all(values)
    expected=sorted(re.findall(r'%[0-9]+\$[ds]',values[0]))
    assert all(sorted(re.findall(r'%[0-9]+\$[ds]',v))==expected for v in values)
for i,folder in enumerate(['values','values-ar','values-fr','values-es','values-pt']):
    lines=['<?xml version="1.0" encoding="utf-8"?>','<resources>']
    for key,values in data.items():
        value=html.escape(values[i],quote=False).replace("'","\\'").replace('"','\\"').replace('\n','\\n')
        lines.append(f'    <string name="rv_{key}">{value}</string>')
    (root/'app/src/main/res'/folder/'review_improvements.xml').write_text('\n'.join(lines+['</resources>','']),encoding='utf-8')
print(f'{len(data)} review-response strings generated in five languages')
