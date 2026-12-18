import json
from pathlib import Path
import unittest
from examples.check import check

root = Path(__file__).resolve().parents[1]
def read(name):
    return json.loads((root / (name + ".json")).read_text())


class TestKit(unittest.TestCase):
    def test_examples(self):
        schema = read("schema/input")
        self.assertEqual(check(read("examples/input"), schema), 6)
        self.assertEqual(check({}, schema), 10)
        for obj in [None, [], {"extra": True}, {"searchUrls": []},
                    {"searchUrls": ["https://dribbble.com/designers"] * 21},
                    {"searchUrls": ["https://dribbble.com/shots"]},
                    *({"maxResults": v} for v in [None, True, 0, "4", 2.5, 31])]:
            with self.assertRaises(ValueError):
                check(obj, schema)

    def test_document(self):
        fields = read("schema/fields")
        self.assertEqual(len(fields), 14)
        overview = read("schema/dataset")["views"]["overview"]
        self.assertLessEqual(set(overview["transformation"]["fields"]), set(fields))
        html = (root / "index.html").read_text()
        self.assertNotIn("@@", html)
        self.assertIn("https://apify.com/" + read("schema/snapshot")["actor"], html)
        data = json.loads(html.split('type="application/ld+json">')[1].split("</script>")[0])
        self.assertEqual(data["offers"]["price"], "0")
        self.assertIn("default-src 'none'", html)
