import base64, json, sys, urllib.request
desc = ('cute pixel art game sprite lineup, five chibi characters standing in one row, evenly spaced, full body, front view, '
 'identical art style and identical big head size, about 3 heads tall, small simple dark dot eyes, soft pink blush, bold dark outline, korean streetwear. '
 'Character 1 on the far left: woman with a chin-length bob haircut, gray oversized sweatshirt, wide blue jeans. '
 'Character 2: woman with a very short pixie cut, black cropped jacket over white tee, wide beige cargo pants. '
 'Character 3 in the middle: chubby man with a round face and wide round body, short black hair, black hoodie, khaki shorts, red sneakers. '
 'Character 4: slim man with black hair swept up off the forehead, blue puffer jacket, black wide pants. '
 'Character 5 on the far right: man with short neat dark brown hair, white hoodie, light blue jeans.')
seed = int(sys.argv[1])
body = {'description': desc, 'image_size': {'width': 400, 'height': 152}, 'no_background': True,
        'outline': 'single color black outline', 'shading': 'medium shading', 'detail': 'medium detail',
        'view': 'side', 'direction': 'south', 'seed': seed}
req = urllib.request.Request('https://api.pixellab.ai/v2/create-image-pixflux', data=json.dumps(body).encode(),
      headers={'Content-Type': 'application/json', 'Authorization': 'Bearer proxy-injected'})
try: r = json.load(urllib.request.urlopen(req, timeout=300))
except urllib.error.HTTPError as e: print(e.read()[:600]); sys.exit(1)
open(f'lineup_{seed}.png', 'wb').write(base64.b64decode(r['image']['base64'].split(',')[-1]))
print('ok', r.get('usage'))
