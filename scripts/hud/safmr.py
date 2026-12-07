import json
import re
import sys
import zipfile
import xml.etree.ElementTree as ET

NS = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
T = '{%s}t' % NS['m']
BEDS = ['SAFMR 0BR', 'SAFMR 1BR', 'SAFMR 2BR', 'SAFMR 3BR', 'SAFMR 4BR']


def col_index(ref):
    n = 0
    for ch in re.match(r'[A-Z]+', ref).group():
        n = n * 26 + ord(ch) - 64
    return n - 1


def rows(path):
    book = zipfile.ZipFile(path)
    shared = []
    if 'xl/sharedStrings.xml' in book.namelist():
        for si in ET.fromstring(book.read('xl/sharedStrings.xml')).findall('m:si', NS):
            shared.append(''.join(t.text or '' for t in si.iter(T)))
    sheet = sorted(n for n in book.namelist() if n.startswith('xl/worksheets/sheet'))[0]
    for _, el in ET.iterparse(book.open(sheet)):
        if not el.tag.endswith('}row'):
            continue
        cells = {}
        for c in el.findall('m:c', NS):
            v = c.find('m:v', NS)
            if v is not None:
                cells[col_index(c.get('r'))] = shared[int(v.text)] if c.get('t') == 's' else v.text
            else:
                inline = c.find('m:is', NS)
                cells[col_index(c.get('r'))] = ''.join(t.text or '' for t in inline.iter(T)) if inline is not None else ''
        el.clear()
        if cells:
            yield [cells.get(i, '') for i in range(max(cells) + 1)]


def build(source, target, year):
    areas = []
    codes = []
    area_index = {}
    zips = {}
    header = None
    for r in rows(source):
        if header is None:
            header = [' '.join(h.split()) for h in r]
            continue
        rec = dict(zip(header, r))
        code = str(rec.get('ZIP Code', '')).split('.')[0].strip()
        if not code.isdigit():
            continue
        code = code.zfill(5)
        name = rec.get('HUD Fair Market Rent Area Name', '').strip()
        if name not in area_index:
            area_index[name] = len(areas)
            areas.append(name)
            hud_code = str(rec.get('HUD Area Code', '')).strip()
            codes.append(('M' + hud_code[5:10]) if hud_code.startswith('METRO') else ('C' + hud_code[5:10]) if hud_code.startswith('NCNTY') else '')
        rents = [round(float(rec[k] or 0)) for k in BEDS]
        entry = [area_index[name], *rents]
        if code in zips and sum(zips[code][1:]) <= sum(rents):
            continue
        zips[code] = entry
    with open(target, 'w') as f:
        json.dump({'year': year, 'areas': areas, 'codes': codes, 'zips': zips}, f, separators=(',', ':'), sort_keys=True)
    print(f'{len(zips)} ZIP codes in {len(areas)} HUD areas')


if __name__ == '__main__':
    build(sys.argv[1], sys.argv[2], int(sys.argv[3]))
