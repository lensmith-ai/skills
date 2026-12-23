#!/usr/bin/python3
"""Write grain.png: the 160 px print-grain tile (the same noise the page used to draw on a canvas at load)."""
import struct, sys, zlib

M = 0xFFFFFFFF
def imul(a, b): return (a * b) & M
state = {'a': 7}
def rnd():
    state['a'] = (state['a'] + 0x6D2B79F5) & M
    a = state['a']
    t = imul(a ^ (a >> 15), 1 | a)
    t = ((t + imul(t ^ (t >> 7), 61 | t)) & M) ^ t
    return ((t ^ (t >> 14)) & M) / 4294967296

rows = bytearray()
for y in range(160):
    rows.append(0)
    for x in range(160):
        v, k = rnd(), rnd()
        light = v > .5
        col = 255 if light else 0
        rows += bytes((col, col, col, round((k ** 1.6) * (30 if light else 46))))
def chunk(tag, data): return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data) & M)
png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', 160, 160, 8, 6, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(bytes(rows), 9)) + chunk(b'IEND', b'')
open(sys.argv[1], 'wb').write(png)
print('grain', len(png), 'bytes')
