"""Build the Korean browser asset from the upstream Potion model files."""
import hashlib
import json
import re
import struct
import sys
from pathlib import Path


MODEL_SHA256 = "14b5eb39cb4ce5666da8ad1f3dc6be4346e9b2d601c073302fa0a31bf7943397"
HANGUL = re.compile(r"[가-힣ㄱ-ㅎㅏ-ㅣ]")
VOCAB = re.compile(r"^[▁가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9]{1,40}$")


def main(source, output):
    tokenizer = json.loads((source / "tokenizer.json").read_text())
    model = tokenizer["model"]
    if model["type"] != "Unigram":
        raise ValueError("Expected the upstream Unigram tokenizer.")
    selected = [
        (index, piece, score)
        for index, (piece, score) in enumerate(model["vocab"])
        if VOCAB.fullmatch(piece) and (HANGUL.search(piece) or piece == "▁")
    ]
    output.mkdir(parents=True, exist_ok=True)
    with (source / "model.safetensors").open("rb") as reader:
        if hashlib.file_digest(reader, "sha256").hexdigest() != MODEL_SHA256:
            raise ValueError("Unexpected model checksum.")
        reader.seek(0)
        header_size = int.from_bytes(reader.read(8), "little")
        tensor = json.loads(reader.read(header_size))["embeddings"]
        rows, dimension = tensor["shape"]
        if tensor["dtype"] != "F32" or rows != len(model["vocab"]):
            raise ValueError("Unexpected embedding tensor.")
        unpack = struct.Struct(f"<{dimension}f")
        pack = struct.Struct(f"<f{dimension}b")
        start = 8 + header_size + tensor["data_offsets"][0]
        with (output / "vectors.bin").open("wb") as writer:
            for index, _, _ in selected:
                reader.seek(start + index * unpack.size)
                row = unpack.unpack(reader.read(unpack.size))
                scale = max(map(abs, row)) / 127 or 1
                writer.write(pack.pack(scale, *(round(value / scale) for value in row)))
    index = {
        "dimension": dimension,
        "pieces": [[piece, round(score, 5)] for _, piece, score in selected],
    }
    (output / "index.json").write_text(json.dumps(index, ensure_ascii=False, separators=(",", ":")) + "\n")
    (output / "LICENSE").write_bytes((source / "LICENSE").read_bytes())


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(__file__).resolve().parents[1] / "assets" / "meaning")
