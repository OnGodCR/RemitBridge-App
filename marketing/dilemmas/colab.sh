#!/bin/bash
# colab.sh <story>: draws a story on a Google Colab machine, to see how it compares with the Mac.
# In a notebook with a GPU:  !git clone -q --depth 1 https://github.com/OnGodCR/RemitBridge-App /content/app; bash /content/app/marketing/dilemmas/colab.sh 9
# Only the picture is made here. The voice isn't in the repository, so finish.sh adds it on the Mac.
S=${1:-9}; cd /content; nvidia-smi --query-gpu=name,driver_version --format=csv,noheader; nproc; T=$(date +%s)
[ -d app ] || git clone -q --depth 1 https://github.com/OnGodCR/RemitBridge-App app
which google-chrome >/dev/null || { wget -q https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb; apt-get -qq update; apt-get -qq install -y ./google-chrome-stable_current_amd64.deb vulkan-tools libnvidia-gl-$(nvidia-smi --query-gpu=driver_version --format=csv,noheader | cut -d. -f1) >/dev/null 2>&1; }
(cd app/marketing/intro-video && { [ -d node_modules ] || npm ci --silent; } && ln -sfn intro-video/node_modules ../node_modules); cd app/marketing/dilemmas; mkdir -p work/t; echo "setup $(( $(date +%s) - T )) s"
for G in "--use-angle=vulkan --enable-features=Vulkan --disable-vulkan-surface --no-sandbox" "--use-angle=gl-egl --no-sandbox"; do echo "== $G"; GPU_ARGS="$G" TIME=1 STORY=$S timeout 170 node render.mjs stills work/t 60 2 2.1 5 5.1 9 14 20 26 2>&1 | cut -c1-220 | head -14; done
ls -la work/t
