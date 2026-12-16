#!/bin/bash
set -e
cd /home/user/patch
python3 p13.py >/dev/null
python3 p14.py
[ -f p15.py ] && python3 p15.py
[ -f p16.py ] && python3 p16.py
[ -f p17.py ] && python3 p17.py
[ -f p18.py ] && python3 p18.py
[ -f p19.py ] && python3 p19.py
[ -f p20.py ] && python3 p20.py
[ -f p21.py ] && python3 p21.py
[ -f p22.py ] && python3 p22.py
[ -f p23.py ] && python3 p23.py
[ -f p24.py ] && python3 p24.py
[ -f p25.py ] && python3 p25.py
[ -f p26.py ] && python3 p26.py
[ -f p27.py ] && python3 p27.py
[ -f p28.py ] && python3 p28.py
true
