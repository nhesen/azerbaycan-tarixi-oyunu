"""Compose the two local modules in an isolated user-owned development project."""
from pathlib import Path
import json, os, re, shutil, struct
from readiness import inspect_city
from preflight import game_dependencies, runtime_inputs
from runtime_source import linked, stamp
from adapter import base, once, span, mirror_files, MOD, lock, validate, check_content

# The Qala mode replaces the original GlobalDefaultGameMode. U still opens
# the Baku blueprint by name, which is not a hard asset dependency.
CITY_MODE_COOK = b'+DirectoriesToAlwaysCook=(Path="/Game/VehicleTemplate/Blueprints")\n'

def replace_ini(source, edits):
    # Only replace named keys within their own section. Never reserialize repeated UE array entries.
    lines=source.splitlines(keepends=True)
    section=None; seen=set()
    for i, line in enumerate(lines):
        if line.strip().startswith('['):
            section=line.strip()[1:-1]
        name=(section,line.split('=',1)[0].strip())
        if name in edits:
            if name in seen: raise ValueError('Duplicate INI key '+name[1])
            lines[i]=name[1]+'='+edits[name]+'\n'
            seen.add(name)
    if seen!=set(edits): raise ValueError('Missing INI keys '+str(set(edits)-seen))
    return ''.join(lines)

def compose_files(overlay, project):
    out={k:v for k,v in overlay.items() if k.startswith(MOD) or k.startswith('Config/')}
    code=MOD+'BakuDrive.cpp'
    out[code]=once(out[code].decode('utf-8'),
        'IMPLEMENT_PRIMARY_GAME_MODULE( FDefaultGameModuleImpl, BakuDrive, "BakuDrive" );',
        'IMPLEMENT_GAME_MODULE(FDefaultGameModuleImpl, BakuDrive);').encode()
    # The hidden host is still present below the street. Its XY location
    # must not appear as a parked car. Keep the optional marker unset.
    minimap = MOD + 'BakuMap.cpp'
    out[minimap] = span(out[minimap].decode('utf8'),
                        '\tconst UBakuTraffic* Traffic =',
                        '\t// The ways into the metro', '').encode('utf8')
    # Here follows the motorcycle or walker, even after dismount. A reaction
    # must never target the pawn that was moved under the original street.
    crowd = MOD + 'BakuPeople.cpp'
    people = once(out[crowd].decode('utf8'), 'Noise = Car->GetActorLocation();', 'Noise = Here;')
    # Smoke tests and normal gameplay now share the same city population policy.
    out[crowd] = once(people, 'One.Scolds_ > 0.0f ? Car->GetActorLocation() - One.At',
                       'One.Scolds_ > 0.0f ? Here - One.At').encode('utf8')
    # Keep the original module name used by serialized city classes, redirects and materials.
    # Suppress the city's lighting clock and underground trains on the independent duel map.
    for name,world in [('BakuMetro','World'),('BakuLight','City'),('BakuNight','City')]:
        k=MOD+name+'.cpp'
        body=out[k].decode('utf8')
        anchor='Super::OnWorldBeginPlay('+world+');'
        body=once(body,anchor,anchor+'\n\tif (UWorld::RemovePIEPrefix('+world+'.GetOutermost()->GetName()) != TEXT("/Game/City/Baku")) { return; }')
        if name=='BakuNight':
            body=once(body,'Super::Tick(Delta);','Super::Tick(Delta);\n\tif (UWorld::RemovePIEPrefix(GetWorld()->GetOutermost()->GetName()) != TEXT("/Game/City/Baku")) { return; }')
        if '#include "Engine/World.h"' not in body:
            body=once(body,'#include "'+name+'.h"','#include "'+name+'.h"\n#include "Engine/World.h"')
        out[k]=body.encode('utf8')
    external=json.loads(overlay['BakuDrive.uproject'])
    game=json.loads((project/'QalaQapisi.uproject').read_bytes())
    if external['EngineAssociation']!=game['EngineAssociation']: raise ValueError('Incompatible editor versions')
    if [m['Name'] for m in external['Modules']]!=['BakuDrive']:raise ValueError('Unexpected module')
    game['Modules']+=external['Modules']
    used={p['Name'] for p in game['Plugins']}
    # Skip only development services that do not supply game assets.
    for p in external['Plugins']:
        if p['Name'] not in used and p['Name'] not in ('ModelContextProtocol','EditorToolset'):
            game['Plugins'].append(p)
    game_dependencies(game)
    out['QalaQapisi.uproject']=(json.dumps(game,indent=2)+'\n').encode()
    for path in sorted((project/'Source').rglob('*')):
        if path.is_file():
            key=path.relative_to(project).as_posix()
            raw=path.read_bytes()
            if key.endswith('.Target.cs'):
                raw=once(raw.decode(),'ExtraModuleNames.Add("QalaQapisi");',
                    'ExtraModuleNames.AddRange(new string[] { "QalaQapisi", "BakuDrive" });').encode()
            out[key]=raw
    # K opens the map through the operating system, so it must remain on
    # disk beside the packaged game instead of being trapped inside a pak.
    build = 'Source/QalaQapisi/QalaQapisi.Build.cs'
    anchor = '        bUseUnity = false;'
    names = ('Baki.html', 'Data.js', 'Relief.js', 'Trees.js', 'Landmarks.js', 'City3D.js', 'Passages.js', 'ODbL.md')
    loose = ''.join(f'\n        RuntimeDependencies.Add("$(ProjectDir)/Atlas/{name}", StagedFileType.NonUFS);'
                    for name in names if (project/'Atlas'/name).is_file())
    out[build] = once(out[build].decode(), anchor, anchor + loose).encode()
    maps='/Script/EngineSettings.GameMapsSettings'
    engine=replace_ini(out['Config/DefaultEngine.ini'].decode('utf-8-sig'),{
        (maps,'GameDefaultMap'):'/Engine/Maps/Entry',
        (maps,'EditorStartupMap'):'/Engine/Maps/Entry',
        (maps,'GlobalDefaultGameMode'):'/Script/QalaQapisi.QalaGameMode',
    })
    out['Config/DefaultEngine.ini']=(engine+'\n[/Script/Engine.Engine]\nNearClipPlane=4.0\n').encode()
    # Use Qala's identity and original city staging list, including streamed .umap pieces.
    section='[/Script/UnrealEd.ProjectPackagingSettings]'
    original=out['Config/DefaultGame.ini'].decode('utf-8-sig')
    qgame=(project/'Config/DefaultGame.ini').read_text(encoding='utf-8')
    if original.count(section) != 1 or qgame.count(section) != 1:
        raise ValueError('Missing or duplicate UE packaging settings')
    # Insert inside the packaging section, even when other Qala settings follow it.
    following = re.compile(r'^[ \t]*\[', re.M)
    city_settings = following.split(original.split(section, 1)[1], 1)[0]
    next_section = following.search(qgame, qgame.index(section) + len(section))
    end = next_section.start() if next_section else len(qgame)
    out['Config/DefaultGame.ini'] = ((qgame[:end] + '\n' + city_settings +
        '\n+DirectoriesToAlwaysCook=(Path="/Game/City")\n').encode() +
        CITY_MODE_COOK + qgame[end:].encode())
    for file in ('Baslat.cmd','Baslat.command','BASLAT.md','Baslat-Brauzer.cmd','Brauzer.md','OXU.txt','README.md'):
        out[file]=(project/file).read_bytes()
    # The standalone source release and the installed project share these
    # notes. Do not send users to the unmerged project's launch command.
    out['OXU.txt'] = ('QALA QAPISI  /  UE 5.8  /  BAKI\n\n'
        'İlk açılış üçün mənbə arxivindəki Baki-Tam.cmd faylından istifadə et.\n'
        'Yığma başa çatdıqdan sonra Runtime içində Baslat.cmd işləyir.\n\n'
        + 'ƏSAS MENYU\n' + out['OXU.txt'].decode().partition('ƏSAS MENYU\n')[2]
          .replace('Əvvəl Baki-Qos.cmd ilə yerli layihəni hazırla.', 'İlk quraşdırma üçün Baki-Tam.cmd işlət.')
        ).encode()
    out['BASLAT.md'] = ('# Qala qapısı · UE 5.8\n\nİlk quraşdırma üçün mənbə arxivindəki '
        '**Baki-Tam.cmd** faylını işə sal. Qalan əmrlər artıq hazırlanmış Runtime layihəsinə aiddir.\n\n'
        + '## Windows 64 bit' + out['BASLAT.md'].decode().partition('## Windows 64 bit')[2]
          .replace('Oyun 1280 × 720 pəncərədə açılır.', 'Oyun saxlanmış ekran parametrlərindən istifadə edir.')
        ).encode()
    out['README.md'] = ('# Qala Qapısı · Bakı · UE 5.8\n\n'
        'İlk quraşdırma üçün mənbə arxivində **Baki-Tam.cmd** aç. [Düymələr](OXU.txt) · '
        '[Quraşdırmadan sonrakı yığma](BASLAT.md)\n\n'
        'QalaQapisi və BakuDrive bu layihədə birlikdə yığılır. Şəhərin böyük faylları ilk '
        'quraşdırmada əlavə edilir. Əsas oyun menyusunda 1–5 məkanı seçir, U Bakı səviyyəsini açır. '
        'F10 ilə geri qayıt. Döyüş qala həyətindədir. Real UE yığması və gəzinti ayrıca sınaq tələb edir.\n\n'
        'Baku Drive by orzazade, https://github.com/orzazade/baku-drive\n\n'
        'Mənbə və istifadə qeydləri Notices qovluğundadır.\n').encode()
    # Preserve the player's own window size and the upstream project's first-run defaults.
    out['Baslat.cmd'] = out['Baslat.cmd'].replace(b' -windowed -ResX=1280 -ResY=720', b'')
    out['.gitignore']=b'*\n'
    stamp(out,project)
    return out

def _city_summary(p, stream, size):
    # The v1 developer maps use the UE 5.8 saved-hash layout. Leave other
    # summaries to Unreal. Do not read the 1.5 GB persistent level into RAM.
    stream.seek(0)
    prefix = stream.read(52)
    if struct.unpack_from('<5i', prefix, 4) != (-9, 864, 522, 1018, 0):
        return
    header, versions = struct.unpack_from('<ii', prefix, 44)
    offset = 52 + 20 * versions  # GUID and int32 for each custom version
    if versions < 0 or not offset + 4 <= header < size:
        raise ValueError('Şəhər xəritəsinin başlığı natamamdır: ' + str(p))
    stream.seek(offset)
    fields = stream.read(min(header-offset, 4096))
    name = ('/Game/City/' + p.stem).encode('ascii') + b'\0'
    if not fields.startswith(struct.pack('<i', len(name)) + name):
        raise ValueError('Şəhər xəritəsi öz adı ilə uyğun gəlmir: ' + str(p))

    # Only interpret the consecutive saved/compatible version records of
    # the release pack. Empty compressed chunks and additional package lists
    # leave a fixed displacement to the 64-bit BulkDataStartOffset.
    version = b'++UE5+Release-5.8\0'
    first = fields.find(version, 4 + len(name))
    second = first + len(version) + 14
    if first < 0 or not fields.startswith(version, second):
        return
    pos = second + len(version)
    if len(fields) < pos + 28:
        raise ValueError('Şəhər xəritəsinin versiya qeydi natamamdır: ' + str(p))
    flags, chunks, _, extra, _, bulk = struct.unpack_from('<5Iq', fields, pos)
    if flags or chunks or extra or bulk <= 0:
        return
    # A v1 level with a payload table has a package tag followed by the
    # trailer. Its empty table alone takes 48 bytes in these 5.8 maps.
    minimum = bulk + 4
    if len(fields) >= pos + 56 and struct.unpack_from('<q', fields, pos+48)[0] == minimum:
        minimum += 48
    if size < minimum:
        raise ValueError('Şəhər xəritəsinin məlumatı yarımçıqdır: ' + str(p))


def valid_package(p):
    if p.is_symlink() or not p.is_file(): raise FileNotFoundError(str(p))
    with p.open('rb') as f:
        size = os.fstat(f.fileno()).st_size
        if f.read(4)!=bytes.fromhex('c1832a9e') or size<128:
            raise ValueError('Expected an uncooked UE development package: '+str(p))
        if p.suffix == '.umap':
            _city_summary(p, f, size)

def _template_target(name):
    # Native BakuWalker falls back to /Game/Characters/Mannequins.
    # Other characters can legitimately share the parent directory.
    return 'Characters/Mannequins' if name == 'Characters' else name


def _walker_gaps(content):
    # ABakuWalker::Best can use a Blueprint with its own figure. Native
    # BeginPlay needs the unarmed animation even with a custom Player mesh.
    if (content / 'Walking/BP_Walker.uasset').is_file():
        return []
    root = content / 'Characters/Mannequins'
    required = [root / 'Anims/Unarmed/ABP_Unarmed.uasset']
    if not (content / 'People/Player.uasset').is_file():
        required.append(root / 'Meshes/SKM_Manny_Simple.uasset')
    return [asset for asset in required if not asset.is_file()]


def _fill_mannequins(source, content):
    # Only called on the isolated copy. Some staged assets may be hard
    # links to the installer input, so never open an existing file for write.
    root = content / 'Characters/Mannequins'
    gaps = _walker_gaps(content)
    for asset in gaps:
        valid_package(source / asset.relative_to(root))
    for asset in source.rglob('*'):
        if linked(asset):
            raise ValueError('Template link: ' + str(asset))
        if not asset.is_file():
            continue
        target = root / asset.relative_to(source)
        if target.is_file():
            continue
        target.parent.mkdir(parents=True, exist_ok=True)
        with asset.open('rb') as src, target.open('xb') as dst:
            shutil.copyfileobj(src, dst)
    for asset in gaps:
        valid_package(asset)


def templates(engine,content):
    """Optional Windows/macOS layout of locally installed UE development templates."""
    if engine is None:return {}
    info=json.loads((engine/'Engine/Build/Build.version').read_text(encoding='utf-8-sig'))
    if (info.get('MajorVersion'),info.get('MinorVersion'))!=(5,8):
        raise ValueError('The local engine must be UE 5.8')
    root=engine/'Templates'
    paths={
        'VehicleTemplate':root/'TP_VehicleAdv/Content/VehicleTemplate',
        'Vehicles':root/'TemplateResources/Standard/Vehicles/Content',
        'Input':root/'TemplateResources/High/Input/Content',
        'Characters':root/'TemplateResources/High/Characters/Content/Mannequins'
    }
    supplied = {name:path for name,path in paths.items()
                if content is None or not (content/_template_target(name)).exists()}
    if content is not None and 'Characters' not in supplied and _walker_gaps(content):
        supplied['Characters'] = paths['Characters']
    return supplied

def ground(content,vehicle=None):
    parts={}
    for p in (content/'City').glob('Ground_*.umap'):
        match=re.fullmatch(r'Ground_(0|[1-9][0-9]*)\.umap',p.name)
        if match:parts[int(match[1])]=p
    if not parts or sorted(parts)!=list(range(len(parts))): raise ValueError('Expected Ground_0.umap and contiguous city levels')
    # BakuGround stops at the first missing file. In developer builds,
    # tools/unreal_city.py writes [placed, bad, far] after saving each map.
    # Accept builds distributed without the notes, but catch a missing tail
    # when a successful generation record proves the level existed.
    for note in (content/'City').glob('Ground_*.json'):
        match=re.fullmatch(r'Ground_(0|[1-9][0-9]*)\.json',note.name)
        if not match or int(match[1]) in parts or note.is_symlink() or not note.is_file():
            continue
        if note.stat().st_size > 256: continue  # successful notes have two counts and an empty list
        try:
            record=json.loads(note.read_bytes())
        except ValueError:
            continue
        if (isinstance(record,list) and len(record)==3 and record[1]==[]
                and type(record[0]) is int and record[0]>=0
                and type(record[2]) is int and record[2] in (0,1)):
            raise ValueError(f'{note.name} — {note.with_suffix(".umap").name} çatışmır')
    for path in list(parts.values())+[content/'City/Baku.umap',(vehicle or content/'VehicleTemplate')/'Blueprints/BP_VehicleAdvGameMode.uasset']:
        valid_package(path)
    return len(parts)

def connect(source, target, project,engine=None, *, private_stage=False):
    source=source.resolve()
    if (source/'unreal/BakuDrive.uproject').exists():source=source/'unreal'
    target=target.resolve()
    if source==target or source in target.parents or target in source.parents:raise ValueError('Use separate locations')
    if target.exists():raise FileExistsError('Output already exists. Keep or rename it first: '+str(target))
    import native_project
    if native_project.is_native(project):
        if not private_stage:
            validate(source)
        files = native_project.read_current(project)
    else:
        _,overlay=validate(source)
        files=compose_files(overlay,project)
    content=source/'Content'
    supplied=templates(engine,content)
    check_content(content,supplied)
    count=ground(content,supplied.get('VehicleTemplate'))
    if (content/'Qala').exists() or (content/'Scene').exists():raise ValueError('Content path collision')
    report=inspect_city(content)
    if report['errors']:raise ValueError('\n'.join(report['errors']))
    for item in report['warnings']:print('!',item)
    if private_stage and (source.name!='unreal' or source.parent.name!='developer' or not source.parents[1].name.startswith('CityTemp-') or source.parents[2]!=target.parent):
        raise ValueError('Only an isolated, temporary download may be linked')
    folders=[(content,'Content'),(project/'Tools','Tools'),(project/'Notices','Notices'),(project/'Atlas','Atlas')]
    for name,path in supplied.items():
        folders.append((path,'Content/'+_template_target(name)))
    for key in ['Plugins','Build']:
        if (source/key).is_dir():folders.append((source/key,key))
    total=0
    for path,_ in folders:
        if linked(path):raise ValueError('Symlink '+str(path))
        for p in path.rglob('*'):
            if linked(p):raise ValueError('Symlink '+str(p))
            if p.is_file() and not (private_stage and path==content):total+=p.stat().st_size
    if shutil.disk_usage(target.parent).free<total+8*1024**3:raise OSError('Insufficient space for private copy and build cache')
    import tempfile
    with tempfile.TemporaryDirectory(prefix='Combined-',dir=target.parent) as temp:
        staged=Path(temp)/'QalaQapisi'
        mirror_files(staged,files)
        (staged/'Baslat.command').chmod(0o755)
        for path,dest in folders:
            if dest == 'Content/Characters/Mannequins' and (staged / dest).is_dir():
                _fill_mannequins(path, staged / 'Content')
                continue
            ignore=None
            if dest=='Content/VehicleTemplate':
                # Engine's offroad example is not a dependency of the city's game mode.
                ignore=shutil.ignore_patterns('OffroadCar')
            # A private installation has no source to preserve after successful assembly.
            copy=os.link if private_stage and path==content else shutil.copy2
            shutil.copytree(path,staged/dest,ignore=ignore,copy_function=copy)
        check_content(staged/'Content')
        # Omit only generated copies of the Qala environments. They regenerate on first run.
        scene=staged/'Content/Scene';scene.mkdir()
        for name in ('enemy','horse','rider'):
            for suffix in ('.anim','.qgm'):
                p=project/'Content/Scene'/(name+suffix)
                shutil.copyfile(p,scene/p.name)
        # Check the files actually copied, before publishing the Runtime directory.
        runtime_inputs(staged)
        if ground(staged/'Content')!=count:raise ValueError('Staging mismatch')
        (staged/'Qala-check.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
        (staged/'Qala.source').write_text(lock['commit'],encoding='ascii')
        staged.rename(target)
    return count

if __name__=='__main__':
    import argparse
    parser=argparse.ArgumentParser(description='Qala Qapısı + your local city in one Unreal project')
    parser.add_argument('source',type=Path)
    parser.add_argument('--engine',type=Path,help='optional root of your installed UE 5.8 for missing development templates')
    options=parser.parse_args()
    try:
        target=base/'Runtime'
        n=connect(options.source,target,base.parent,options.engine)
        print(f'{n} city levels staged. Start {target}/Baslat.cmd or Baslat.command. U opens the city, F10 returns.')
    except (OSError,ValueError) as err:parser.exit(1,str(err)+'\n')
