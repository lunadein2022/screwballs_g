import base64, json, sys, urllib.request
desc = ('cute pixel art game sprite lineup of four korean people standing side by side in one row, evenly spaced, full body, front view, '
 'all with the SAME chibi style and the SAME big head size, about 3 heads tall, small simple dark dot eyes, soft pink blush, bold dark outline, white sneakers. '
 'From left to right: '
 '1) young woman tv producer, black hair in a ponytail, black headset with microphone, purple windbreaker, black pants; '
 '2) middle-aged man, short gray hair, black glasses, gray cardigan, dark slacks; '
 '3) young woman fan, long straight black hair, red knit beanie, red padded winter coat, white scarf, jeans; '
 '4) young man fan, short black hair, red knit beanie, red padded winter coat, white scarf, jeans')
seed = int(sys.argv[1])
body = {'description': desc, 'image_size': {'width': 400, 'height': 152}, 'no_background': True,
        'outline': 'single color black outline', 'shading': 'medium shading', 'detail': 'medium detail',
        'view': 'side', 'direction': 'south', 'seed': seed}
req = urllib.request.Request('https://api.pixellab.ai/v2/create-image-pixflux', data=json.dumps(body).encode(),
      headers={'Content-Type': 'application/json', 'Authorization': 'Bearer proxy-injected'})
try: r = json.load(urllib.request.urlopen(req, timeout=300))
except urllib.error.HTTPError as e: print(e.read()[:600]); sys.exit(1)
open(f'staff_{seed}.png', 'wb').write(base64.b64decode(r['image']['base64'].split(',')[-1]))
print('ok', r.get('usage'))
