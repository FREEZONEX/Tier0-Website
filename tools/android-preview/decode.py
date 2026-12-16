import zxingcpp
from PIL import Image
from pathlib import Path
for width in [1490,882,701]:
 for key in ['huawei','xiaomi','oppo','vivo','honor']:
  path=Path(f'qr-{width}-{key}.png')
  code=zxingcpp.read_barcode(Image.open(path))
  assert code and code.text=='https://tier0.cn/download/android/?store='+key,(path,code and code.text)
  print('QR',width,key,'PASS')
