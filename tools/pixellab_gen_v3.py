import base64, json, sys, urllib.request
PRE = 'cute pixel art game character with large head, chibi 3 heads tall proportions, head is one third of body height, small simple dark dot eyes, soft pink blush, bold dark outline, trendy korean streetwear, '
POST = ', standing relaxed, front view, full body, sneakers, clean dark outline'
C = {
 'maru':  (48, 68, 'short petite korean woman, chin-length bob dark brown hair, oversized gray sweatshirt, wide light blue jeans, black sneakers'),
 'bomi':  (48, 92, 'very tall slim korean woman, short pixie auburn hair, cropped black puffer jacket, white t-shirt, wide beige cargo pants, white sneakers'),
 'dochi': (48, 68, 'short chubby korean man, messy black hair, round black glasses, black hoodie, orange crossbody bag, khaki shorts, red sneakers'),
 'yoon':  (48, 92, 'very tall slim korean man, swept black purple hair, blue puffer jacket, black wide pants, blue sneakers'),
 'haram': (48, 84, 'tall korean young man, spiky blonde hair, white hoodie, light blue jeans, white sneakers'),
 'me':    (48, 76, 'young korean woman tv producer, brown ponytail, black headset, purple windbreaker, black pants'),
 'fanf': (48, 72, 'young korean woman fan, long straight black hair, red knit beanie, red padded winter coat, white scarf, holding nothing, jeans, white sneakers'),
 'fanm': (48, 76, 'young korean man fan, short black hair, red knit beanie, red padded winter coat, white scarf, holding nothing, jeans, white sneakers'),
 'cp':    (48, 76, 'middle-aged korean man, short gray hair, glasses, gray cardigan, dark slacks'),
}
seed = int(sys.argv[1]); tag = sys.argv[2]
for cid in sys.argv[3:]:
    w, h, desc = C[cid]
    body = {'description': PRE + desc + POST, 'image_size': {'width': w, 'height': h}, 'no_background': True,
            'outline': 'single color black outline', 'shading': 'medium shading', 'detail': 'medium detail',
            'view': 'side', 'direction': 'south', 'seed': seed}
    req = urllib.request.Request('https://api.pixellab.ai/v2/create-image-pixflux', data=json.dumps(body).encode(),
          headers={'Content-Type': 'application/json', 'Authorization': 'Bearer proxy-injected'})
    try: r = json.load(urllib.request.urlopen(req, timeout=240))
    except urllib.error.HTTPError as e: print(cid, 'HTTP', e.code, e.read()[:300]); continue
    open(f'g7_{cid}_{tag}.png', 'wb').write(base64.b64decode(r['image']['base64'].split(',')[-1]))
    print(cid, 'ok', r.get('usage'), flush=True)
