# Laver en testvideo (y4m) til Chromes falske kamera: grå baggrund,
# en mørk "løber" krydser midten af billedet. 30 billeder/s, 6 s, gentages.
import sys
B, H, FPS, N = 320, 240, 30, 180
ud = open(sys.argv[1], 'wb')
ud.write(f'YUV4MPEG2 W{B} H{H} F{FPS}:1 Ip A1:1 C420jpeg\n'.encode())
uv = bytes([128]) * ((B // 2) * (H // 2) * 2)
for f in range(N):
    y = bytearray([128]) * (B * H)
    # løberen bevæger sig fra x=-40 til x=360 i billede 100-140
    if 100 <= f <= 140:
        x0 = -40 + (f - 100) * 10
        for r in range(int(H * 0.2), int(H * 0.8)):
            for c in range(max(x0, 0), min(x0 + 40, B)):
                y[r * B + c] = 20
    ud.write(b'FRAME\n')
    ud.write(bytes(y))
    ud.write(uv)
ud.close()
