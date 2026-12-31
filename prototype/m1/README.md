# M1 · Mənbə modelləri və istinadlar

Oyunu [Unreal Engine 5.8 layihəsindən](../ue5/README.md) işə sal. Bu qovluqda çevirmə, yoxlama və müqayisə üçün istifadə olunan materiallar saxlanılır.

- [GLB modelləri və Blender faylları](world/README.md). UE-də [animasiya](../ue5/Tests/JoinAnimation.py) və [material](../ue5/Tests/JoinHorseMaterial.py) sınaqları `assets/horse.glb`, `assets/rider.glb` və `assets/enemy.glb` fayllarını birbaşa oxuyur.
- [Model və tekstura lisenziyaları](assets/ASSET_LICENSES.md) · [Qrafika və şriftlər](game/ASSET_LICENSES.md) · [OFL](ui/OFL.txt)
- [Tarixi istinadlar](../../docs/m1/history/README.md) · [Sınaq qeydləri](../../docs/m1/STATUS.md) · [Köhnə kadrlar](world/proof)

## Godot 4.8 arxivi

[05958bf3 versiyasında](https://github.com/nhesen/azerbaycan-tarixi-oyunu/tree/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1) əvvəlki səhnələr, idarəetmə, [rəqibin məntiqi](https://github.com/nhesen/azerbaycan-tarixi-oyunu/tree/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/ai), [sınaqlar](https://github.com/nhesen/azerbaycan-tarixi-oyunu/tree/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/tests) və [işəsalma təlimatı](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/README.md) birlikdə saxlanılır. Həmin versiyanı ayrıca qovluğa çıxarmaq üçün repozitoriyanın kökündə bu əmri işlət.

```sh
git worktree add --detach ../qala-godot-m1 05958bf342ceaa301ae9ccf18a103d50b21ba73f
```

Köhnə sabit modellər üçün [təmas yoxlaması](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/prototype/m1/tests/qa_mount_contact.py) və [zirehin ayrılması](https://github.com/nhesen/azerbaycan-tarixi-oyunu/blob/05958bf342ceaa301ae9ccf18a103d50b21ba73f/tools/m1/split_armor.py) həmin dövrün model quruluşunu tələb edir. Hazırkı süvarinin yəhərdəki mövqeyi və cilovla təması [UE səhnə sınağında](../ue5/Tests/Stage.cpp) yoxlanır.

Arxivdəki layihə faylı `prototype/m1/project.godot` adlanır.
