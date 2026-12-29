"""M1-QA-001. Reject a 5 cm first-key error hidden by a correct rest pose.

Usage: python qa_probe_start.py /path/to/integration/tools/m1/check_pipeline.py
Run only with the reviewed integration script. No tracked files are changed.
"""
import contextlib
import io
import json
from pathlib import Path
import runpy
import struct
import sys


def shift_first_key(path):
    """Edit the Y component only in the probe's dense float translation stream."""
    data = bytearray(path.read_bytes())
    magic, version, size, length, tag = struct.unpack_from("<4sIII4s", data)
    if (magic, version, size, tag) != (b"glTF", 2, len(data), b"JSON"):
        raise ValueError("Expected the version 2 binary probe")
    meta = json.loads(data[20:20 + length])
    bin_size, bin_tag = struct.unpack_from("<I4s", data, 20 + length)
    if bin_tag != b"BIN\x00" or 28 + length + bin_size > size:
        raise ValueError("Missing embedded GLB buffer")
    targets = [
        anim["samplers"][channel["sampler"]]
        for anim in meta["animations"] for channel in anim["channels"]
        if channel["target"]["path"] == "translation"
        and meta["nodes"][channel["target"]["node"]]["name"] == "Saddle"
    ]
    if len(targets) != 1 or targets[0].get("interpolation", "LINEAR") != "LINEAR":
        raise ValueError("Expected one linear Saddle translation track")
    acc = meta["accessors"][targets[0]["output"]]
    view = meta["bufferViews"][acc["bufferView"]]
    if (acc["componentType"] != 5126 or acc["type"] != "VEC3" or "sparse" in acc
            or acc["count"] < 3 or view["buffer"] != 0):
        raise ValueError("Unsupported probe layout")
    offset = 28 + length + view.get("byteOffset", 0) + acc.get("byteOffset", 0) + 4
    if abs(struct.unpack_from("<f", data, offset)[0] - 1.5) > 0.001:
        raise ValueError("Unexpected first key in the clean fixture")
    struct.pack_into("<f", data, offset, 1.55)
    path.write_bytes(data)


def check(target):
    # Reuse the submitted export and verification code. Alter only the temporary GLB.
    entry = runpy.run_path(str(target))["main"]
    original = entry.__globals__["EXPORT"]
    hook = (
        "\nimport runpy\nfrom pathlib import Path\n"
        f"runpy.run_path({str(Path(__file__).resolve())!r})['shift_first_key']("
        "Path(__file__).with_name('probe.glb'))\n"
    )
    entry.__globals__["EXPORT"] = original + hook
    log = io.StringIO()
    try:
        with contextlib.redirect_stdout(log):
            entry()
    except SystemExit as stop:
        detail = str(stop.code)
        print(detail.strip())
        if "Expected (0.0, 1.5, 0.0) got (0.0, 1.55, 0.0)" in detail and "M1_PROBE_OK" not in detail:
            print("PASS M1-QA-001: first-key offset rejected")
            return 0
        print("INCONCLUSIVE: check the failure reason, tools and fixture")
        return 2
    finally:
        entry.__globals__["EXPORT"] = original
    print(log.getvalue().strip())
    if "PASS:" not in log.getvalue():
        print("INCONCLUSIVE: no probe verdict")
        return 2
    print("FAIL M1-QA-001: check accepted a 1.55 m first key over a 1.50 m rest pose")
    return 1


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Usage: python qa_probe_start.py path/to/check_pipeline.py")
    sys.exit(check(Path(sys.argv[1]).resolve()))
