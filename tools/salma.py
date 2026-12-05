# Reads numbered lines with the online Edge voice (default ar-EG-SalmaNeural, the "Salma Online (Natural)" voice in Edge)
# and saves one mp3 per number, named by its number. Lines come from the numbered text file the recording script tool writes.
# Needs: python -m pip install edge-tts      and an internet connection.
# usage: python tools/salma.py <numbered.txt> <out folder> <from> <to> [voice]
import asyncio, os, re, sys
import edge_tts

src, out, a, b = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
voice = sys.argv[5] if len(sys.argv) > 5 else 'ar-EG-SalmaNeural'
text = open(src, encoding='utf-8-sig').read()
lines = {int(m.group(1)): m.group(2).strip() for m in re.finditer(r'^(\d+)\. (.+?)\s*$', text, re.M)}
os.makedirs(out, exist_ok=True)

async def one(n):
    f = os.path.join(out, f'{n}.mp3')
    if os.path.exists(f) and os.path.getsize(f) > 2000:
        return 'kept'
    for tries in range(4):
        try:
            await edge_tts.Communicate(lines[n], voice).save(f)
            return 'made'
        except Exception as e:  # the service sometimes drops a request; wait and try again
            err = e
            await asyncio.sleep(3 * (tries + 1))
    raise RuntimeError(f'{n}: {err}')

async def main():
    missing = [n for n in range(a, b + 1) if n not in lines]
    if missing:
        sys.exit('no text for ' + ' '.join(map(str, missing)))
    done = {}
    for n in range(a, b + 1):
        r = await one(n)
        done[r] = done.get(r, 0) + 1
    print(f'{b - a + 1} files in {out}: ' + ', '.join(f'{k} {v}' for k, v in done.items()))

asyncio.run(main())
