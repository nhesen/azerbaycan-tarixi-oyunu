"""Local developer data only. See CREDITS.md for ODbL and attribution.

Baku Drive by orzazade, https://github.com/orzazade/baku-drive
The two packs follow setup.zsh. No finished game, trailers or soundtrack.
"""
from contextlib import ExitStack, closing
import hashlib
import http.client
import json
from pathlib import Path, PurePosixPath
import re
import shutil
import tarfile
import tempfile
import time
import unicodedata
from urllib.error import HTTPError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

ROOT = 'https://github.com/orzazade/baku-drive/releases/download/v1/'
API = 'https://api.github.com/repos/orzazade/baku-drive/releases/assets/'
BLOCK = 1024 * 1024
MANIFEST = Path(__file__).with_name('packs.json')


def manifest():
    packs = json.loads(MANIFEST.read_text(encoding='utf8'))
    counts = {'models': 3, 'city': 8}
    if set(packs) != set(counts):
        raise ValueError('Expected only city and models')
    for group, count in counts.items():
        if len(packs[group]) != count:
            raise ValueError('Wrong part count for ' + group)
        for i, row in enumerate(packs[group]):
            name = group + '.tar.' + chr(97 + i)
            if (row['name'] != name or row['url'] != ROOT + name or
                    type(row['id']) is not int or row['id'] <= 0 or
                    type(row['size']) is not int or not 0 < row['size'] <= 2**31 or
                    not re.fullmatch('[0-9a-f]{64}', row['sha256'])):
                raise ValueError('Unexpected pack record ' + name)
    return packs


class _GitHubOnly(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        target = urlsplit(newurl)
        if target.scheme != 'https' or target.netloc not in {
            'github.com', 'api.github.com', 'objects.githubusercontent.com',
            'release-assets.githubusercontent.com', 'github-releases.githubusercontent.com'
        }:
            raise ValueError('Unexpected GitHub release redirect')
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def _download(partial, row, url):
    offset = partial.stat().st_size if partial.exists() else 0
    size = row['size']
    headers = {'User-Agent': 'QalaQapisi-UE5', 'Accept': 'application/octet-stream',
               'Accept-Encoding': 'identity'}
    if offset:
        headers['Range'] = 'bytes=%d-' % offset
    request = Request(url, headers=headers)
    with build_opener(_GitHubOnly()).open(request, timeout=90) as response:
        if response.status == 200:  # Server ignored Range. Start a new file.
            offset = 0
        elif (response.status != 206 or
              response.headers.get('Content-Range') != f'bytes {offset}-{size-1}/{size}'):
            raise ValueError('Wrong byte range for ' + row['name'])
        length = response.headers.get('Content-Length')
        if length is not None and int(length) != size - offset:
            raise ValueError('Release size changed: ' + row['name'])
        with partial.open('ab' if offset else 'wb') as stream:
            next_report = offset + 128 * BLOCK
            while True:
                chunk = response.read(BLOCK)
                if not chunk:
                    break
                offset += len(chunk)
                if offset > size:
                    raise ValueError('Overlong release: ' + row['name'])
                stream.write(chunk)
                if offset >= next_report:
                    print(f"  {row['name']} {offset * 100 // size}%", flush=True)
                    next_report += 128 * BLOCK
            if offset != size:
                raise ConnectionError('Interrupted part: ' + row['name'])


def _verified(file, row):
    if file.stat().st_size != row['size']:
        return False
    digest = hashlib.sha256()
    with file.open('rb') as stream:
        for chunk in iter(lambda: stream.read(BLOCK), b''):
            digest.update(chunk)
    return digest.hexdigest() == row['sha256']


def _link(p):
    return p.is_symlink() or getattr(p, 'is_junction', lambda: False)()


def _cached(cache, row):
    """Only fully verified, private files are eligible for reuse."""
    final = cache / row['name']
    partial = cache / (row['name'] + '.part')
    for file in (final, partial):
        if _link(file) or (file.exists() and (not file.is_file() or file.stat().st_nlink != 1)):
            raise ValueError('Not a private cache file: ' + str(file))
    if final.exists():
        if not _verified(final, row):
            raise ValueError('Bad cached part. Move it aside before retrying: ' + str(final))
        return final
    return None


def _part(cache, row):
    cached = _cached(cache, row)
    if cached is not None:
        return cached
    final = cache / row['name']
    partial = cache / (row['name'] + '.part')
    url = API + str(row['id'])
    for attempt in range(4):
        try:
            if not partial.exists() or partial.stat().st_size < row['size']:
                _download(partial, row, url)
        except HTTPError as exc:
            exc.close()
            if exc.code in (403, 404, 429) and url != row['url']:
                # API limit or re-upload. The named URL must still match the pinned digest.
                url = row['url']
                continue
            if attempt == 3 or exc.code < 500:
                raise
            # A failing API gateway may still leave the named release
            # reachable. Keep the same partial file, backoff and digest.
            if attempt >= 1 and exc.code in (502, 503, 504):
                url = row['url']
        except (OSError, http.client.HTTPException) as exc:
            if attempt == 3:
                raise OSError('Resume download later: ' + row['name']) from exc
        else:
            if _verified(partial, row):
                partial.rename(final)
                return final
            partial.unlink()
            if attempt > 0:
                raise ValueError('Release data changed, SHA-256 mismatch: ' + row['name'])
        time.sleep(2 ** attempt)
    raise OSError('Download failed: ' + row['name'])


def _stream_verified(rows, cache, scratch):
    """One verified tar part at a time, with no writes to the prior archive cache."""
    for row in rows:
        print('SHA-256:', row['name'], flush=True)
        existing = _cached(cache, row)
        path = existing if existing is not None else _part(scratch, row)
        try:
            with path.open('rb') as stream:
                yield stream
        finally:
            # Close the handle before unlinking on Windows. Never remove a prior download.
            if existing is None:
                path.unlink()


class _Joined:
    """Tar headers and large files can both cross arbitrary part boundaries."""
    def __init__(self, streams):
        self.streams = iter(streams)
        self.current = next(self.streams, None)

    def read(self, size):
        pieces = []
        while self.current is not None and size:
            block = self.current.read(size)
            if block:
                size -= len(block)
                pieces.append(block)
            else:
                self.current = next(self.streams, None)
        return b''.join(pieces)


def _path(name, group):
    if not name or name.startswith('/') or '\\' in name:
        raise ValueError('Unsafe archive name')
    parts = []
    for part in name.split('/'):
        if part in ('', '.'):
            continue
        if (part.endswith((' ', '.')) or re.search(r'[\x00-\x1f<>:"|?*]', part)
                or re.fullmatch(r'(?i)(con|prn|aux|nul|conin\$|conout\$|(?:com|lpt)[0-9¹²³])', part.split('.')[0].rstrip())):
            raise ValueError('Invalid Windows path: ' + name)
        parts.append(part)
    if group == 'models':
        if parts[:2] != ['unreal', 'Content']:
            return None
        parts = parts[2:]
    if not parts or any(s.startswith('.') or s.casefold() in {
            '__macosx', 'music', 'film', 'films', 'soundtrack', 'soundtracks', 'movies'
    } for s in parts):
        return None
    suffix = Path(parts[-1]).suffix.casefold()
    allowed = {'.uasset', '.umap', '.uexp', '.ubulk', '.uptnl', '.ufont',
               '.txt', '.png', '.json', '.bin', '.ttf', '.otf'}
    if parts[0] == 'Sounds':
        allowed.add('.wav')  # CC0 / public-domain environment effects in the developer pack.
    return Path(*parts) if suffix in allowed else None


def offline_layout(folder):
    """Check the full local split set before staging. Hash each part at use."""
    if _link(folder) or not folder.is_dir():
        raise NotADirectoryError(str(folder))
    for rows in manifest().values():
        for row in rows:
            path = folder / row['name']
            if _link(path) or not path.is_file():
                raise FileNotFoundError(str(path))
            if path.stat().st_size != row['size']:
                raise ValueError('Wrong offline part size: ' + str(path))


def _source_model(archive, entry):
    """Recognize v1 authoring inputs without copying them into Unreal Content."""
    path = PurePosixPath(entry.name)
    if path.suffix.lower() != '.glb':
        return False
    if path.parts[0] != 'art' and path.parts[:2] != ('target', 'moto'):
        return False
    with archive.extractfile(entry) as stream:
        header = stream.read(12)
    if (entry.size < 20 or header[:8] != b'glTF\x02\0\0\0'
            or int.from_bytes(header[8:], 'little') != entry.size):
        raise ValueError('Invalid source GLB header: ' + entry.name)
    return True


def _extract(root, group, rows, seen, cache, scratch, *, offline=False):
    count = 0
    source_models = 0
    with ExitStack() as stack:
        if scratch is None:
            paths = []
            for row in rows:
                print('SHA-256:', row['name'], flush=True)
                # Never fall through to _part in offline mode, even if an
                # external disk disappears after the initial layout check.
                path = _cached(cache, row) if offline else _part(cache, row)
                if path is None:
                    raise FileNotFoundError(str(cache / row['name']))
                paths.append(path)
            streams = (stack.enter_context(p.open('rb')) for p in paths)
        else:
            streams = stack.enter_context(closing(_stream_verified(rows, cache, scratch)))
        print('Extracting', group, flush=True)
        joined = _Joined(streams)
        archive = stack.enter_context(tarfile.open(fileobj=joined, mode='r|', bufsize=128*1024))
        for entry in archive:
            if not entry.isdir() and (not entry.isfile() or entry.issparse()):
                raise ValueError('Links or special files in developer pack: ' + entry.name)
            rel = _path(entry.name, group)
            if entry.isdir():
                continue
            if rel is None:
                if group == 'models' and _source_model(archive, entry):
                    source_models += 1
                continue
            key = unicodedata.normalize('NFC', rel.as_posix()).casefold()
            if key in seen:
                raise ValueError('Duplicate developer file: ' + entry.name)
            seen.add(key)
            file = root / rel
            file.parent.mkdir(parents=True, exist_ok=True)
            with archive.extractfile(entry) as data, file.open('xb') as target:
                shutil.copyfileobj(data, target, BLOCK)
                if target.tell() != entry.size:
                    raise ValueError('Short archive member: ' + entry.name)
            count += 1
        # Tar can stop at an end marker before the final padding part.
        # Still require *every* pinned part, including any unread tail.
        if scratch is not None:
            for _ in streams:
                pass
    if not count and not source_models:
        raise ValueError('No developer content in ' + group)
    if source_models:
        print('Verified source GLB headers:', source_models, flush=True)
    return count


def install(cache: Path, dev: Path, *, low_disk=False, offline=False) -> int:
    """Offline uses the supplied split archive folder read-only, without HTTP."""
    if offline and low_disk:
        raise ValueError('Offline parts cannot be consumed as downloads')
    cache, dev = Path(cache), Path(dev)
    project = dev / 'unreal'
    content = project / 'Content'
    if any(_link(p) for p in (dev, project, cache, content)) or not project.is_dir():
        raise ValueError('Use a fresh local developer workspace and cache')
    if content.exists() and (not content.is_dir() or any(content.iterdir())):
        raise FileExistsError('Already populated: ' + str(content))
    if content.resolve() in (cache.resolve(), *cache.resolve().parents):
        raise ValueError('Keep cache outside the destination Content directory')
    if offline:
        offline_layout(cache)
    else:
        cache.mkdir(parents=True, exist_ok=True)
    packs = manifest()
    # A corrupt existing tail must fail before a missing earlier part costs
    # bandwidth. Recheck at consumption since a transfer can take hours.
    gap = False
    for group in ('models', 'city'):
        for row in packs[group]:
            if gap:
                _cached(cache, row)
            elif not (cache / row['name']).is_file():
                gap = True
    seen = set()
    count = 0
    with tempfile.TemporaryDirectory(dir=project, prefix='QalaPacks-') as tmp:
        root = Path(tmp) / 'Content'
        scratch = Path(tmp) / 'part' if low_disk else None
        if scratch is not None:
            scratch.mkdir()
        for group in ('models', 'city'):
            try:
                count += _extract(root, group, packs[group], seen, cache, scratch, offline=offline)
            except (tarfile.TarError, EOFError) as exc:
                raise ValueError('Incomplete developer pack: ' + group) from exc
        if not (root/'City/Baku.umap').is_file() or not (root/'City/Ground_0.umap').is_file():
            raise ValueError('Incomplete developer map')
        if content.exists():
            content.rmdir()  # Only succeeds for the originally empty directory.
        root.rename(content)
    return count
