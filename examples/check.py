"""Check an input against the public Apify build. No Actor run or uploads."""
import argparse
import json
from pathlib import Path
from urllib.request import Request, urlopen

API = "https://api.apify.com/v2/acts/benthepythondev~dribbble-designers-scraper/builds/default"
BUILD = "WoFcMAOiIV1caIa4Q"


def check(data, schema):
    fields = schema["properties"]
    if not isinstance(data, dict) or set(data) - set(fields):
        raise ValueError("Use a JSON object with searchUrls and maxResults only.")
    urls = data.get("searchUrls", fields["searchUrls"]["default"])
    rule = fields["maxResults"]
    limit = data.get("maxResults", rule["default"])
    if type(limit) not in (int, float) or not rule["minimum"] <= limit <= rule["maximum"] or int(limit) != limit:
        raise ValueError("maxResults must be an integer from 1 to 30.")
    # The implementation reads only the first 20. Empty input falls back to Berlin.
    if not isinstance(urls, list) or not 1 <= len(urls) <= 20:
        raise ValueError("Supply 1 to 20 directory URLs.")
    import re
    for url in urls:
        if not isinstance(url, str) or not re.fullmatch(
                r"https://dribbble\.com/designers/?(?:\?[^\s#\\]+)?", url):
            raise ValueError("Use https://dribbble.com/designers with optional filters.")
    return len(urls) * int(limit)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path, nargs="?", default=Path(__file__).with_name("input.json"))
    parser.add_argument("--offline", action="store_true", help="Use the included build snapshot")
    parser.add_argument("--probe", action="store_true", help="Mark a QA request")
    args = parser.parse_args()
    try:
        if args.offline:
            schema = json.loads((Path(__file__).resolve().parents[1] / "schema/input.json").read_text())
        else:
            headers = {"X-IE-Probe": "1"} if args.probe else {}
            with urlopen(Request(API, headers=headers), timeout=20) as response:
                build = json.load(response)["data"]
            if build["id"] != BUILD or build["status"] != "SUCCEEDED":
                raise ValueError("The live build changed. Review the schema before using these limits.")
            schema = json.loads(build["inputSchema"])
        ceiling = check(json.loads(args.input.read_text()), schema)
    except (ValueError, KeyError, OSError, TypeError) as error:
        parser.error(str(error))
    print(json.dumps({"schema": "snapshot" if args.offline else "apify",
                      "maxRows": ceiling, "actorStarted": False}))


if __name__ == "__main__":
    main()
