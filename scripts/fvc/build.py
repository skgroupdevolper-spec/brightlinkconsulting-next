"""Bundle the visa cost calculators into public/blc/fvc.js.
Fees: fees.json. Wording: calc-text.json and page-text.json (calculator texts of each visa page)."""
import json, os, subprocess
H = os.path.dirname(os.path.abspath(__file__))
R = os.path.dirname(os.path.dirname(H))
load = lambda n: json.load(open(os.path.join(H, n), encoding='utf-8'))
def fix(o):
    if isinstance(o, str): return o.replace('FamilyVisaUAE', 'Brightlink')
    if isinstance(o, list): return [fix(x) for x in o]
    if isinstance(o, dict): return {k: fix(v) for k, v in o.items()}
    return o
text = {}
for k, v in load('page-text.json').items():
    if k in ('residency-calculator.json', 'home.json'): text[k] = v
    elif k == 'ui.json': text[k] = {'calc': v['calc'], 'serviceCalc': v['serviceCalc']}
    else:
        sub = {x: v[x] for x in ('calculator', 'dubaiCalculator') if x in v}
        if sub: text[k] = sub
ct = load('calc-text.json'); ct.pop('legacy', None)
data = {'fees': load('fees.json'), 'ct': fix(ct), 'text': fix(text)}
parts = ['core.js', 'm_family.js', 'm_familymodel.js', 'm_residency.js', 'm_golden.js', 'm_newborn_medical.js', 'm_respages.js', 'm_property.js', 'm_investor.js', 'm_maid_iloe.js', 'm_employment_eid.js', 'm_vw_tawjeeh.js', 'm_tasheel_driving.js', 'm_dld.js', 'm_reval.js', 'ui.js', 'ui_step.js', 'ui_res.js', 'mount.js']
s = '/* Visa cost calculators: step-by-step government fee estimates with WhatsApp, PDF and share. Built by scripts/fvc/build.py */\n(function () {\n\'use strict\';\nconst FVDATA=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
s += ''.join(open(os.path.join(H, p), encoding='utf-8').read() for p in parts) + '})();\n'
s = s.replace("'</span><b>' + esc(aed(", "'</span><b class=\"notranslate\">' + esc(aed(").replace("'</span><b>' + esc(R.aedFils(", "'</span><b class=\"notranslate\">' + esc(R.aedFils(")
out = os.path.join(R, 'public', 'blc', 'fvc.js')
open(out, 'w', encoding='utf-8').write(s)
subprocess.run(['node', '--check', out], check=True)
print('fvc.js', len(s))
