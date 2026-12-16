"""Produce an unsigned, data-preserving recovery APK from the Whole House preview."""
import argparse
from pathlib import Path
import struct as st
from zipfile import ZIP_DEFLATED, ZipFile

LAUNCHER = 'com.projectphantom.game.MainActivity'
VERSION_CODE_ID = 0x0101021B


def patch_pool(chunk, replacements):
    header_size = st.unpack_from('<H', chunk, 2)[0]
    count, styles, flags, begin, style_start = st.unpack_from('<IIIII', chunk, 8)
    if (header_size, styles, flags, style_start) != (28, 0, 0, 0) or begin != 28 + count * 4:
        raise ValueError('Unsupported Android preview manifest string pool')
    offsets = st.unpack_from(f'<{count}I', chunk, 28)
    strings = []
    for offset in offsets:
        at = begin + offset
        size = st.unpack_from('<H', chunk, at)[0]
        end = at + 2 + 2 * size
        if size >= 32768 or chunk[end:end+2] != b'\x00\x00':
            raise ValueError('Invalid or long Android manifest string')
        strings.append(chunk[at+2:end].decode('utf-16le'))
    for old in replacements:
        if strings.count(old) != 1:
            raise ValueError(f'Expected exactly one Android manifest string {old!r}')
    data, indices = bytearray(), []
    for value in strings:
        value = replacements.get(value, value)
        item = value.encode('utf-16le')
        indices.append(len(data))
        data += st.pack('<H', len(item)//2) + item + b'\x00\x00'
    data += bytes((-len(data)) % 4)
    out = bytearray(chunk[:28])
    st.pack_into('<I', out, 4, begin + len(data))
    return out + st.pack(f'<{count}I', *indices) + data


def manifest(data, old_name, new_name, old_code, new_code):
    if st.unpack_from('<HHI', data) != (3, 8, len(data)) or new_code <= old_code:
        raise ValueError('Expected Android manifest and a forward-only version bump')
    offset, pool_count, version_count, ids = 8, 0, 0, ()
    chunks = bytearray()
    while offset < len(data):
        kind, header, size = st.unpack_from('<HHI', data, offset)
        if not 8 <= header <= size <= len(data) - offset:
            raise ValueError('Invalid Android manifest chunk')
        part = bytearray(data[offset:offset+size])
        if kind == 1:
            part = patch_pool(part, {old_name: new_name, '.MainActivity': LAUNCHER})
            pool_count += 1
        elif kind == 0x0180:
            ids = st.unpack_from(f'<{(size-header)//4}I', part, header)
        elif kind == 0x0102:
            attr_off, stride, count = st.unpack_from('<HHH', part, header+8)
            for i in range(count):
                at = header+attr_off+i*stride
                name_ix = st.unpack_from('<I', part, at+4)[0]
                if name_ix < len(ids) and ids[name_ix] == VERSION_CODE_ID:
                    if st.unpack_from('<HBBI', part, at+12) != (8, 0, 0x10, old_code):
                        raise ValueError('Unexpected version code')
                    st.pack_into('<I', part, at+16, new_code)
                    version_count += 1
        chunks += part
        offset += size
    if (pool_count, version_count) != (1, 1):
        raise ValueError('Unexpected Android manifest structure')
    return st.pack('<HHI', 3, 8, 8+len(chunks)) + chunks


def repair(source, output, old_name, new_name, old_code, new_code):
    with ZipFile(source) as src, ZipFile(output, 'w', ZIP_DEFLATED) as dst:
        for item in src.infolist():
            if item.filename.startswith('META-INF/'):
                continue  # Stale signature; use the original signing key after zipalign.
            contents = src.read(item)
            if item.filename == 'AndroidManifest.xml':
                contents = manifest(contents, old_name, new_name, old_code, new_code)
            dst.writestr(item, contents)
    print('Unsigned repair created. Align, sign with the existing signer, then verify the launcher.')


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('source', type=Path)
    p.add_argument('output', type=Path)
    p.add_argument('old_name')
    p.add_argument('new_name')
    p.add_argument('old_code', type=int)
    p.add_argument('new_code', type=int)
    args = p.parse_args()
    repair(**vars(args))
