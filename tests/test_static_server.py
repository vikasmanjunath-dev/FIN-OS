"""T-252: the browser-test server answers at once for an image that exists only in iCloud."""
import os
import sys
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import smoke_pages  # noqa: E402


def test_cloud_only_image_gets_a_placeholder(monkeypatch):
    monkeypatch.setattr(smoke_pages, "is_cloud_only", lambda path: True)
    with smoke_pages.static_server() as base:
        body = urllib.request.urlopen(f"{base}/assets/images/anything.jpg", timeout=10).read()
    assert body == smoke_pages.PIXEL


def test_a_local_file_is_served_as_it_is():
    with smoke_pages.static_server() as base:
        body = urllib.request.urlopen(f"{base}/manifest.json", timeout=30).read()
    assert body.lstrip().startswith(b"{")
