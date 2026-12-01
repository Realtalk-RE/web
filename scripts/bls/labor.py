import json
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'hud'))
from safmr import rows

TRADES = {
    'carpenter': '47-2031',
    'painter': '47-2141',
    'drywall': '47-2081',
    'floor': '47-2042',
    'tile': '47-2044',
    'plumber': '47-2152',
    'electrician': '47-2111',
    'roofer': '47-2181',
    'hvac': '49-9021',
    'laborer': '47-2061',
    'construction': '47-0000'
}
CODES = {code: name for name, code in TRADES.items()}
NAMES = list(TRADES)
STATES_ONLY = {'PR', 'VI', 'GU'}


def number(v):
    try:
        return float(v)
    except (TypeError, ValueError):
        return None


def read(path):
    areas = {}
    for i, r in enumerate(rows(path)):
        if i == 0:
            header = r
            continue
        rec = dict(zip(header, r))
        trade = CODES.get(rec.get('OCC_CODE'))
        if not trade:
            continue
        area = areas.setdefault(rec['AREA'], {
            'title': rec['AREA_TITLE'],
            'state': rec['PRIM_STATE'],
            'wages': {},
            'jobs': {}
        })
        area['wages'][trade] = number(rec.get('H_MEAN'))
        area['jobs'][trade] = number(rec.get('TOT_EMP')) or 0
    return areas


def weighted(areas):
    out = {}
    for trade in NAMES:
        total = jobs = 0
        for a in areas:
            w, n = a['wages'].get(trade), a['jobs'].get(trade, 0)
            if w and n:
                total += w * n
                jobs += n
        out[trade] = total / jobs if jobs else None
    return out


def row(title, wages):
    return [title, *[round(wages[t], 2) if wages.get(t) else None for t in NAMES]]


def build(folder, target, year):
    metros = read(os.path.join(folder, f'oesm{year % 100}ma', f'MSA_M{year}_dl.xlsx'))
    rural = read(os.path.join(folder, f'oesm{year % 100}ma', f'BOS_M{year}_dl.xlsx'))
    states = read(os.path.join(folder, f'oesm{year % 100}st', f'state_M{year}_dl.xlsx'))
    fips = {code: a['state'] for code, a in states.items()}
    national = weighted([a for a in states.values() if a['state'] not in STATES_ONLY])
    by_state = {}
    for a in rural.values():
        by_state.setdefault(a['state'], []).append(a)
    rural_rows = {}
    for code, a in states.items():
        parts = by_state.get(a['state'])
        wages = weighted(parts) if parts else a['wages']
        wages = {t: wages.get(t) or a['wages'].get(t) for t in NAMES}
        rural_rows[code] = row(f"Rural {a['title']}", wages)
    data = {
        'year': year,
        'trades': NAMES,
        'national': [round(national[t], 2) for t in NAMES],
        'metros': {code: row(a['title'], a['wages']) for code, a in metros.items()},
        'states': rural_rows,
        'fips': fips
    }
    with open(target, 'w') as f:
        json.dump(data, f, separators=(',', ':'), sort_keys=True)
    print(f"{len(data['metros'])} metro areas, {len(rural_rows)} states")
    print('national', dict(zip(NAMES, data['national'])))


if __name__ == '__main__':
    build(sys.argv[1], sys.argv[2], int(sys.argv[3]))
