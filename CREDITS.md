# 밀림의 심장 · 제작 자료

## 정글 재질

[Poly Haven CC0](https://polyhaven.com/license) 자료 네 개를 4K 원본에서 각각 2048×2048로 변환하고 하나의 4096×4096 WebP 파일로 묶었습니다. 경량판은 1536×1536입니다.

- [Bark Brown 02](https://polyhaven.com/a/bark_brown_02) — Rob Tuytel
- [Rock Pitted Mossy](https://polyhaven.com/a/rock_pitted_mossy) — Dimitrios Savva, Rico Cilliers
- [Forest Ground 04](https://polyhaven.com/a/forest_ground_04) — Rob Tuytel, Rico Cilliers
- [Mossy Rock](https://polyhaven.com/a/mossy_rock) — Rob Tuytel

## 동작

The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

[Carnegie Mellon University Graphics Lab Motion Capture Database](http://mocap.cs.cmu.edu/). BVH conversion by Bruce Hahne, 2010. [Dataset mirror and terms](https://github.com/una-dinosauria/cmu-mocap/blob/master/READMEFIRST.txt).

motion.js는 BVH의 관절 위치에서 팔과 다리, 척추 각도를 계산하고 게임용 골격에 맞게 줄인 자료입니다. 02_01 걷기, 02_03 달리기, 127_25 장애물 도약, 01_03 매달리기와 흔들기 구간을 사용했습니다.

## 오프닝 음악

〈세 번의 노크〉(Three Knocks)는 이 게임을 위해 작곡한 오리지널 곡입니다. 악보와 합성 코드는 scripts/opening.py에 있습니다. 직접 합성한 목재 노크와 북소리, 아래 표기한 아마존 환경 녹음의 일부를 사용했습니다.

관현악 파트는 [FluidSynth](https://www.fluidsynth.org/)와 [TimGM6mb](https://packages.debian.org/stable/timgm6mb-soundfont) 음색으로 렌더링했습니다. TimGM6mb.sf2는 Tim Brechbill(2004), David Bolton(2010)의 GPL-2 자료입니다. 게임에는 완성한 스테레오 음원이 들어가며 사운드폰트와 합성기는 포함하지 않습니다.

## 환경 녹음

[Félix Blume, Toucans singing in the Amazonian rainforest, Brazil](https://commons.wikimedia.org/wiki/File:404114_felix-blume_toucans-singing-in-the-amazonian-rainforest-brazil.ogg) · [CC0](https://creativecommons.org/publicdomain/zero/1.0/). 타우아리 인근에서 녹음한 원본 중 77초부터 60초를 발췌하고, 저역 필터와 페이드 효과를 적용해 스테레오 MP3로 변환했습니다.

## 늑대 하울링

[미국 국립공원관리청(NPS), Wolf](https://www.nps.gov/subjects/sound/sounds-wolf.htm) · 알래스카 데날리 국립공원 및 보호구역에서 녹음한 [퍼블릭 도메인 자료](https://www.nps.gov/subjects/sound/gallery.htm)입니다. [원본](https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-WolfDENA.mp3)의 0.21~4.41초 구간을 발췌했습니다. 저음역 잡음을 줄이고 음높이를 유지하며 1.4초로 단축한 뒤 양끝에 페이드를 적용했습니다.

## 라이브러리와 글꼴

Three.js와 Black Han Sans의 라이선스는 THREE-LICENSE.txt와 OFL.txt에 각각 포함했습니다.

## 정글 놀이터

정글 비트와 타일 러시의 음악과 효과음은 Web Audio로 합성합니다. 서리의 하울링은 본편과 같은 데날리 녹음을 사용합니다. 놀이터의 두 display.ttf는 Black Han Sans의 글자 일부를 담은 파일이며 OFL.txt를 적용합니다.
