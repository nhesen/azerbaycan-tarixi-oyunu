# Qız qalası • uzaq siluet

Qiz.glb uzaqdan görünən bədii xarici modeldir. Hazır oyundan model çıxarılmayıb. Müasir qurğular, nəqliyyat, şəhər xəritəsi, avtomobil toqquşma gövdəsi və işıqlandırma qurğuları istifadə edilməyib. Daxilə giriş, tarixi kitabənin yazısı və yaxın məsafəyə aid xırda bərpa detalları modelləşdirilməyib.

## Mənşə və icazələr

Baku Drive by orzazade, https://github.com/orzazade/baku-drive

- [tower.py](https://github.com/orzazade/baku-drive/blob/6a50df41aa42acbf262da17757cb0d3e80486e2b/buildings/maiden-tower/tower.py) faylının MIT lisenziyalı hissələri drive_profile.py modulunda saxlanılıb. Qüllənin meyli, gövdənin yuxarı və aşağı profilləri, çevrəyə toxunan yan divar, pilləli daş sıraları və pəncərə cədvəli həmin mənbədən gəlir. Faylın ilkin Git blob SHA-sı 7e4450f12ba26f66a679b4ca022558e3215cbfe4-dür. Müəllif hüququ bildirişi və tam icazə mətni BakuDrive-MIT.txt faylındadır. Mənbə və paketlə birlikdə qorunmalıdır.
- Ölçü və forma [layihənin qeydlərinə](https://github.com/orzazade/baku-drive/blob/6a50df41aa42acbf262da17757cb0d3e80486e2b/buildings/maiden-tower/README.md) əsaslanır. [İstifadə qaydalarına](https://github.com/orzazade/baku-drive/blob/6a50df41aa42acbf262da17757cb0d3e80486e2b/README.md#licence) uyğun olaraq modelə uyğunlaşdırılmış profil hissələri [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) altında müəllif, mənbə, lisenziya və dəyişikliklər göstərilərək paylaşıla bilər.
- build_qiz.py bu layihə üçün yeni şəbəkə qurur. 29 cüt daş zolağı, dalğalı daş çıxıntıları, içəri oturan yarıqlar və üst haşiyə yaradılır. Yarıqların bir qismi eyni sütuna düzülüb, biri 0,5° sürüşdürülüb. Tor, səth koordinatları, material təyinatı və GLB yazıcısı yenidən hazırlanıb. XV əsrdə bütün detalların məhz bu cür olduğuna dair iddia yoxdur.
- Rob Tuytel, Poly Haven [Sandstone Blocks 05](https://polyhaven.com/a/sandstone_blocks_05), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Layihədəki gate_ashlar_diff.jpg, gate_ashlar_nor_gl.jpg və gate_ashlar_arm.jpg faylları 512 × 512 pikselə endirilib və modelə yerləşdirilib. Bu üç xəritənin ilkin SHA-256 dəyərləri layihənin baki_manifest.json faylında gate bölməsindədir.

## Yığım və yoxlama

Python 3.12.16, NumPy 2.3.5 və Pillow 13.0.0 ilə yığılıb. Birinci arqument mövcud teksturaların olduğu assets qovluğudur. İkinci arqument yeni modelin yoludur.

```sh
python3 build_qiz.py /path/to/prototype/m1/assets Qiz.glb
```

Təkrar yığım baytlarla eyni nəticə verib. SHA-256 `c9e04305224b078043ee909d2354c9010d9399fc1309847234878381558928a6`. Godot 4.8 təmiz idxalında bir material, 20 910 üçbucaq, üç tekstura və işlək təpə rəngləri yoxlanılıb. Miqyas 1 metrdir. Mərkəz qüllənin dairəvi gövdəsinin altında yerləşir. Çıxıntı +X, əsas yarıqlar +Z istiqamətindədir. Dayaq yerdən 2 m aşağı, qüllənin üstü 28 m yuxarıdadır. Bu modelə ayrıca işıq və kamera daxil deyil.
