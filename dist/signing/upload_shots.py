# Uploads rendered PNGs into the en-GB version localization's screenshot sets.
import hashlib, json, os, sys, urllib.request
from asc import call

LOC = '4cf21a65-a305-4d79-b059-44e54c456d83'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'marketing')
ORDER = ['gates', 'melody', 'stack', 'racing', 'dodge', 'traffic']
SETS = {  # displayType -> file prefix
    'APP_IPHONE_67': 'iphone',
    'APP_IPAD_PRO_3GEN_129': 'ipad',
}

def raw(method, url, data, headers):
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    r = urllib.request.urlopen(req)
    return r.status, r.headers, r.read()

def screenshot_sets():
    s, r = call('GET', f'/v1/appStoreVersionLocalizations/{LOC}/appScreenshotSets?limit=50')
    assert s == 200, (s, r)
    return {d['attributes']['screenshotDisplayType']: d['id'] for d in r['data']}

def create_set(display):
    s, r = call('POST', '/v1/appScreenshotSets', {
        'data': {'type': 'appScreenshotSets',
                 'attributes': {'screenshotDisplayType': display},
                 'relationships': {'appStoreVersionLocalization': {
                     'data': {'type': 'appStoreVersionLocalizations', 'id': LOC}}}}})
    assert s in (200, 201), (s, r)
    return r['data']['id']

def clear_set(set_id):
    s, r = call('GET', f'/v1/appScreenshotSets/{set_id}/appScreenshots?limit=50')
    if s != 200: return
    for d in r['data']:
        call('DELETE', f"/v1/appScreenshots/{d['id']}")

def upload_one(set_id, path):
    data = open(path, 'rb').read()
    name = os.path.basename(path)
    s, r = call('POST', '/v1/appScreenshots', {
        'data': {'type': 'appScreenshots',
                 'attributes': {'fileName': name, 'fileSize': len(data)},
                 'relationships': {'appScreenshotSet': {
                     'data': {'type': 'appScreenshotSets', 'id': set_id}}}}})
    assert s in (200, 201), (s, r)
    shot = r['data']
    for op in shot['attributes']['uploadOperations']:
        chunk = data[op['offset']:op['offset'] + op['length']]
        hdrs = {h['name']: h['value'] for h in op.get('requestHeaders', [])}
        st, h, _ = raw('PUT', op['url'], chunk, hdrs)
        assert 200 <= st < 300, st
    s2, r2 = call('PATCH', f"/v1/appScreenshots/{shot['id']}", {
        'data': {'type': 'appScreenshots', 'id': shot['id'],
                 'attributes': {'uploaded': True}}})
    assert s2 == 200, (s2, r2)
    print('uploaded', name)

existing = screenshot_sets()
for display, prefix in SETS.items():
    set_id = existing.get(display) or create_set(display)
    clear_set(set_id)
    for scene in ORDER:
        p = os.path.join(OUT, f'{prefix}_{scene}.png')
        if os.path.exists(p):
            upload_one(set_id, p)
print('done')
