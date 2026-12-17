import zxingcpp
from PIL import Image
from pathlib import Path
expected = {
 'huawei': 'https://appgallery.huawei.com/app/C119786755',
 'xiaomi': 'https://app.mi.com/details?id=io.freezonex.tier0',
 'vivo': 'https://h5coml.vivo.com.cn/h5coml/appdetail_h5/browser_v2/index.html?appId=5639315',
 'oppo': 'https://tier0.cn/download/android/?store=oppo',
 'honor': 'https://tier0.cn/download/android/?store=honor',
}
for width in [1490,882,701]:
 for key, url in expected.items():
  path=Path(f'qr-{width}-{key}.png')
  code=zxingcpp.read_barcode(Image.open(path))
  assert code and code.text==url,(path,code and code.text)
  print('QR',width,key,'PASS')
