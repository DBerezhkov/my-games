# Происхождение ресурсов

Чужих моделей, картинок и звуков в проекте нет.

- **Модели** `apps/client/public/models/props.glb`, `characters.glb`: вылеплены кодом, `tools/models.py` (`people.py`, `props.py`, набор `kit3d.py` на bpy). Сборка: `tools/blender.sh tools/models.py [people|props]`.
- **Картинки** `apps/client/public/tex/*.webp`: нарисованы Codex (подписка ChatGPT) по описаниям из `tools/draw.json`: `python3 tools/draw.py tools/draw.json [имя ...]`, потом `python3 tools/tex.py` (сшивает края, выравнивает яркость). Исходные png лежат в `sources/tex`, в git их нет.
- **Материалы** `apps/client/public/models/materials.json`: `npx tsx tools/materials.ts`.
- **Просмотр без браузера**: `LOOK_OUT=лист.png npx tsx tools/lookmodels.ts marcus@30 emily+2 "monster!@40" props:car top:item.fuse` (`@` поворот, `+` аксессуар, `!` бег, `^` лицо крупно). Нужен `sharp` из корня репозитория.

## Устройство GLB

- Узел верхнего уровня = вещь или часть тела, под ним безымянные сетки по материалам. `GLTFLoader` убирает точки из имён, настоящее имя лежит в `node.userData.name`.
- Имя материала = ключ в `materials.json`. У текстур надо ставить `flipY = false`, `wrapS = wrapT = RepeatWrapping`, `colorSpace = SRGBColorSpace`; `COLOR_0` линейный (оттенок и затенение), включать `vertexColors`.
- `evac`, `notice`, `notches` - картинки целиком, без повтора.
- Рукоятки щитка: `panel.crank0/1`, дочерние узлы `panel`, вращать вокруг Z.
