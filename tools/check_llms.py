#!/usr/bin/env python3
"""Verify the public llms.txt URL after deployment."""

import sys
from urllib.error import HTTPError, URLError
from urllib.request import urlopen


def main() -> int:
    base_url = sys.argv[1] if len(sys.argv) > 1 else "https://tier0.cn/"
    url = base_url.rstrip("/") + "/llms.txt"

    try:
        with urlopen(url, timeout=25) as response:
            if response.status != 200 or response.url != url:
                raise ValueError(f"原链接返回 {response.status}，实际地址为 {response.url}")
            if (response.headers.get_content_type() != "text/plain"
                    or response.headers.get_content_charset() != "utf-8"):
                raise ValueError(f"响应头应为 text/plain; charset=utf-8，实际为 {response.headers.get('Content-Type')}")
            body = response.read().decode("utf-8")

        lines = body.splitlines()
        if not lines or lines[0] != "# Tier0 中文官网" or "统一命名空间" not in body:
            raise ValueError("标题或正文中的预期中文缺失")
    except (HTTPError, URLError, OSError, ValueError) as error:
        print(f"[ERROR] llms.txt 验收失败 {url}：{error}", file=sys.stderr)
        return 1

    print(f"llms.txt 验收通过 {url}：200、UTF-8、中文标题和正文正常")
    return 0


if __name__ == "__main__":
    sys.exit(main())
