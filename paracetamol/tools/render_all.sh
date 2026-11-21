cd "$(dirname "$0")/.." && mkdir -p build
node tools/render.js 0 1350 build/p0.mp4 & node tools/render.js 1350 2700 build/p1.mp4 & node tools/render.js 2700 4050 build/p2.mp4 & node tools/render.js 4050 5400 build/p3.mp4 & wait
echo DONE
