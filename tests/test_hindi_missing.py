"""The missing-Hindi report: what it counts as page text, and that known keys (quotes included) are not reported."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))
import hindi_missing as hm  # noqa: E402


def test_counts_visible_text_and_attributes_only(tmp_path):
    page = tmp_path / "p.html"
    page.write_text('<h1>Known line</h1><p>Unknown   line</p><input placeholder="Type here"><script>var x="Hidden"</script><b>42</b>')
    assert hm.missing(page, {"Known line"}) == ["Type here", "Unknown line"]


def test_keys_include_ones_with_apostrophes():
    known = hm.keys()
    assert "Reload" in known and len(known) > 100
    assert all("\\'" not in k for k in known)
