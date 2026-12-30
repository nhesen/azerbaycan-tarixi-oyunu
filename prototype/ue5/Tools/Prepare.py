"""Run via UE's PythonScript commandlet. Owns only generated /Game/Qala materials."""
import hashlib
import json
import math
import runpy
from pathlib import Path
import re

import unreal as ue

HERE = Path(__file__).resolve().parent if "__file__" in globals() else Path(
    ue.Paths.convert_relative_path_to_full(ue.Paths.project_dir())) / "Tools"
ART = HERE / "SourceArt"
STAMP = HERE.parent / "Saved" / "QalaMaterials.ok"
DIRECTORY = "/Game/Qala"
FALLBACK = {"base": "white.png", "normal": "flat.png", "orm": "orm.png"}
SLOTS = {"base": "BaseMap", "normal": "NormalMap", "orm": "OrmMap"}
FACTORS = {"r": "RoughScale", "m": "MetalScale", "normal_scale": "NormalScale"}
M = ue.MaterialEditingLibrary
TOOLS = ue.AssetToolsHelpers.get_asset_tools()
ASSETS = ue.get_editor_subsystem(ue.EditorAssetSubsystem) or ue.EditorAssetLibrary


def require(ok, message):
    if not ok:
        raise RuntimeError("Qala materials: " + message)


def read_inputs():
    rows = json.loads((ART / "materials.json").read_text(encoding="utf-8-sig"))
    require(isinstance(rows, list) and rows, "materials.json must be a non-empty array")
    needed = set(FALLBACK.items())
    for index, row in enumerate(rows):
        for role, default in FALLBACK.items():
            name = row[role]
            require(isinstance(name, str), f"bad texture name in row {index}")
            name = name or default
            require(re.fullmatch(r"[a-zA-Z0-9_]+\.(?:png|jpg|jpeg)", name, re.I),
                    f"invalid file name in row {index}: {name}")
            needed.add((role, name))
        row.setdefault("normal_scale", 1.0)
        for key in FACTORS:
            value = row[key]
            require(type(value) in (float, int) and math.isfinite(value) and 0 <= value <= 1,
                    f"bad {key} in row {index}")
    for _, name in needed:
        src = ART / name
        require(src.is_file() and src.stat().st_size > 0, f"missing {src}")
    return rows, sorted(needed)


def save(obj):
    require(ASSETS.save_loaded_asset(obj, False), "save failed " + obj.get_path_name())


def load_or_create(name, cls, factory):
    path = DIRECTORY + "/" + name
    if ASSETS.does_asset_exist(path):
        obj = ASSETS.load_asset(path)
    else:
        obj = TOOLS.create_asset(name, DIRECTORY, cls, factory())
    require(isinstance(obj, cls), "unexpected or missing asset " + path)
    return obj


def texture(role, name):
    src = ART / name
    # Interchange can ignore destination_name. Keep the original filename and
    # isolate imports by channel semantics and content, even for shared maps.
    key = hashlib.sha256(src.read_bytes()).hexdigest()[:16]
    folder = f"{DIRECTORY}/Textures/{role}_{key}"
    path = folder + "/" + src.stem
    imported = not ASSETS.does_asset_exist(path)
    if imported:
        task = ue.AssetImportTask()
        task.set_editor_property("filename", str(src))
        task.set_editor_property("destination_path", folder)
        task.set_editor_property("automated", True)
        task.set_editor_property("save", False)
        task.set_editor_property("replace_existing", False)
        TOOLS.import_asset_tasks([task])
        candidates = [o for o in task.get_objects() if isinstance(o, ue.Texture2D)]
        require(len(candidates) == 1, "texture import failed " + name)
        tex = candidates[0]
        require(tex.get_path_name().split(".")[0].lower() == path.lower(),
                "unexpected import path " + tex.get_path_name())
    else:
        tex = ASSETS.load_asset(path)
        require(isinstance(tex, ue.Texture2D), "wrong asset type " + path)
    compression = ue.TextureCompressionSettings
    settings = {
        "compression_settings": {"base": compression.TC_DEFAULT,
                                 "normal": compression.TC_NORMALMAP,
                                 "orm": compression.TC_MASKS}[role],
        "srgb": role == "base",
        "flip_green_channel": role == "normal",
        "virtual_texture_streaming": False,
    }
    if role == "base":
        settings["compression_no_alpha"] = False
    changed = imported
    for prop, value in settings.items():
        if tex.get_editor_property(prop) != value:
            tex.set_editor_property(prop, value)
            changed = True
    if changed:
        save(tex)
    return tex


def master(maps):
    mat = load_or_create("M_Qala", ue.Material, ue.MaterialFactoryNew)
    M.delete_all_material_expressions(mat)
    mat.set_editor_property("blend_mode", ue.BlendMode.BLEND_MASKED)
    mat.set_editor_property("shading_model", ue.MaterialShadingModel.MSM_DEFAULT_LIT)
    mat.set_editor_property("two_sided", True)
    mat.set_editor_property("opacity_mask_clip_value", 0.5)

    def node(cls, x, y):
        expr = M.create_material_expression(mat, cls, x, y)
        require(expr is not None, "cannot create " + str(cls))
        return expr

    def link(source, channel, target, pin):
        require(M.connect_material_expressions(source, channel, target, pin),
                f"cannot connect {channel!r} to {pin}")

    def output(source, channel, prop):
        require(M.connect_material_property(source, channel, prop),
                f"cannot connect {channel!r} to {prop}")

    samplers = ue.MaterialSamplerType
    sample = {}
    for role, y, sampler in (("base", -640, samplers.SAMPLERTYPE_COLOR),
                             ("orm", 0, samplers.SAMPLERTYPE_MASKS),
                             ("normal", 650, samplers.SAMPLERTYPE_NORMAL)):
        expr = node(ue.MaterialExpressionTextureSampleParameter2D, -1150, y)
        expr.set_editor_property("parameter_name", SLOTS[role])
        expr.set_editor_property("texture", maps[role, FALLBACK[role]])
        expr.set_editor_property("sampler_type", sampler)
        sample[role] = expr
    prop = ue.MaterialProperty
    tint = node(ue.MaterialExpressionVertexColor, -1110, -285)
    base = node(ue.MaterialExpressionMultiply, -415, -515)
    link(sample["base"], "", base, "A")
    link(tint, "", base, "B")
    output(base, "", prop.MP_BASE_COLOR)
    output(sample["base"], "A", prop.MP_OPACITY_MASK)
    # glTF normalTexture.scale affects tangent X and Y only. The same
    # texture can be shared by the horse coat and a full-strength cloth.
    strength = node(ue.MaterialExpressionScalarParameter, -1150, 980)
    strength.set_editor_property("parameter_name", FACTORS["normal_scale"])
    strength.set_editor_property("default_value", 1.0)
    xy = node(ue.MaterialExpressionAppendVector, -910, 980)
    link(strength, "", xy, "A")
    link(strength, "", xy, "B")
    one = node(ue.MaterialExpressionConstant, -910, 1140)
    one.set_editor_property("r", 1.0)
    xyz = node(ue.MaterialExpressionAppendVector, -710, 980)
    link(xy, "", xyz, "A")
    link(one, "", xyz, "B")
    scaled = node(ue.MaterialExpressionMultiply, -490, 760)
    link(sample["normal"], "", scaled, "A")
    link(xyz, "", scaled, "B")
    normal = node(ue.MaterialExpressionNormalize, -240, 760)
    link(scaled, "", normal, "")
    output(normal, "", prop.MP_NORMAL)
    output(sample["orm"], "R", prop.MP_AMBIENT_OCCLUSION)
    for key, channel, y, destination in (("r", "G", 70, prop.MP_ROUGHNESS),
                                         ("m", "B", 350, prop.MP_METALLIC)):
        factor = node(ue.MaterialExpressionScalarParameter, -780, y + 90)
        factor.set_editor_property("parameter_name", FACTORS[key])
        factor.set_editor_property("default_value", 1.0 if key == "r" else 0.0)
        multiply = node(ue.MaterialExpressionMultiply, -420, y)
        link(sample["orm"], channel, multiply, "A")
        link(factor, "", multiply, "B")
        output(multiply, "", destination)
    M.recompile_material(mat)
    save(mat)
    return mat


def make_instance(index, row, parent, maps):
    name = f"I{index:03d}"
    inst = load_or_create(name, ue.MaterialInstanceConstant, ue.MaterialInstanceConstantFactoryNew)
    M.set_material_instance_parent(inst, parent)
    M.clear_all_material_instance_parameters(inst)
    textures = {slot: maps[role, row[role] or FALLBACK[role]] for role, slot in SLOTS.items()}
    for slot, value in textures.items():
        M.set_material_instance_texture_parameter_value(inst, slot, value)
    for key, slot in FACTORS.items():
        M.set_material_instance_scalar_parameter_value(inst, slot, float(row[key]))
    M.update_material_instance(inst)
    # Some engine versions report no change when the chosen value already
    # equals the master default. Test the effective parameter instead.
    for slot, value in textures.items():
        result = M.get_material_instance_texture_parameter_value(inst, slot)
        require(result and result.get_path_name() == value.get_path_name(), name + " " + slot)
    for key, slot in FACTORS.items():
        result = M.get_material_instance_scalar_parameter_value(inst, slot)
        require(result is not None and abs(result - row[key]) < 1e-5, name + " " + slot)
    save(inst)


def prepare():
    STAMP.parent.mkdir(parents=True, exist_ok=True)
    STAMP.write_text("BUILDING\n", encoding="ascii")
    runpy.run_path(str(HERE / "Scenes.py"))["restore"]()
    rows, needed = read_inputs()
    maps = {(role, name): texture(role, name) for role, name in needed}
    mat = master(maps)
    for index, row in enumerate(rows):
        make_instance(index, row, mat, maps)
    for name in ["M_Qala"] + [f"I{i:03d}" for i in range(len(rows))]:
        asset = HERE.parent / "Content" / "Qala" / (name + ".uasset")
        require(asset.is_file() and asset.stat().st_size > 0, f"not saved {name}")
    STAMP.write_text("QALA_MATERIALS_READY\n", encoding="ascii")
    ue.log(f"QALA_MATERIALS_READY textures={len(maps)} instances={len(rows)}")


prepare()
