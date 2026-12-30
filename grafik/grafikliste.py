"""Schreibt spiel/GRAFIKLISTE.md: jeder Platzhalter mit fertigem Bild-Prompt. Aufruf: python grafik/grafikliste.py"""
from pathlib import Path
STIL = """hand-painted storybook look with smooth soft shading and clean, slightly darker coloured outlines; rounded, chunky, friendly shapes; light from the top left; rich violet, warm wood, cream stone and gold, fresh green leaves. Do not copy any object from the style sheet, only the style."""
ENDE = """No text, no letters, no people, no ground, no grass around it, no shadow on the ground, no glow. PNG with real transparency: the background pixels must be fully transparent (alpha 0). Check the file before you deliver it."""
def modell(was, details, extra=''):
    return f"""I attached three images. Image 1 is a simple 3D blockout for my game. Image 2 is a finished building from the same game. Image 3 is my style sheet.
Paint over image 1 so that it becomes finished, richly detailed artwork that looks as if it was painted together with image 2.
KEEP FROM IMAGE 1: camera angle, position, size and outline. Isometric 2:1 view without perspective: vertical lines stay vertical, edges running to the right side fall or rise by exactly 26.6 degrees. No plinth and no base plate, the object stands directly on the ground.
STYLE: {STIL}
THE OBJECT: {was}
DETAILS TO ADD: {details}
{extra + chr(10) if extra else ''}{ENDE} Same picture size as image 1."""
def bogen(was, dinge, extra=''):
    return f"""I attached two images. Image 1 is a finished building from my game, image 2 is my style sheet.
Paint {was}, all in exactly the same style, size and light, neatly separated in a grid with plenty of empty space between them: {dinge}.
STYLE: {STIL}
{extra + chr(10) if extra else ''}{ENDE} Square picture."""
L = [
 ('Waren und Münze', 's_*', 'platzhalter/s_kuchen.png', bogen('eight small game icons', 'two carrots with green tops, a warm-coloured egg with a tiny golden star pattern, an open flour sack with a heart patch, a blue bucket of chicken feed, a rustic loaf of bread, a carrot cake with cream, a thick gold coin with a star, a small sickle with a wooden handle', 'Each icon must be readable at 40 pixels: big simple shape, few details, strong contrast.')),
 ('Bäume', 'baum_1 bis baum_3', 'platzhalter/baum_2.png', bogen('four different fairy-tale trees', 'a round leafy tree with a twisted trunk, an apple tree with a small ladder, a pink blossom tree, a slender birch with a birdhouse', 'All seen slightly from above with roots that end directly in the ground. Original designs, different from the trees in the style sheet.')),
 ('Büsche und Steine', 'busch, fels', 'platzhalter/busch.png', bogen('six small nature objects', 'a berry bush, a flowering bush, a fern, a mossy rock, a group of small stones with daisies, a tree stump with mushrooms', 'Seen slightly from above, the lower edge is soft and irregular so that it blends into a meadow.')),
 ('Wiese', 'wiese', '', bogen('one flat square texture', 'a calm sunny meadow in fresh light green with very soft colour changes and a few tiny grass tufts', 'Seen straight from above, evenly lit, tileable, filling the whole picture, quiet enough that buildings stand out.').replace('No text, no letters, no people, no ground, no grass around it, no shadow on the ground, no glow. PNG with real transparency: the background pixels must be fully transparent (alpha 0). Check the file before you deliver it.', 'No text, no objects, no border.').replace(', neatly separated in a grid with plenty of empty space between them', '')),
 ('Menürahmen', 'aus dem Programm gezeichnet', '', bogen('a set of empty menu parts', 'a large landscape window frame of carved warm wood with a thin golden edge and calm cream parchment inside, a violet title ribbon, a green button, a grey button, a round red close button with a cross, a small cream pill-shaped bar with a golden edge', 'All parts are seen straight from the front. The inner areas stay completely plain so that text fits on them. Original designs, different from the style sheet.')),
 # ---- ab hier: Platzhalter aus der Cloud-Sitzung (grafik/platzhalter2.py) ----
 ('Zeichen für Knöpfe', 's_splitter, s_laden, s_hammer, s_drehen, s_haken, s_kreuz, s_schuppen, s_geschenk', 'platzhalter/s_splitter.png', bogen('eight small game icons', 'a cluster of glowing violet and light blue star crystals, a tiny market stall with a striped awning, a wooden builder hammer with a golden band, two curved arrows forming a circle, a thick white check mark, a thick white cross, a cosy little garden shed with a violet roof, a violet gift box with a golden ribbon', 'Each icon must be readable at 40 pixels: big simple shape, few details, strong contrast.')),
 ('Baustelle klein', 'baustelle_2', 'platzhalter/baustelle_2.png', modell('a small fairy-tale building site covering 2 x 2 tiles, a building is just being started', 'low wall of cream stone blocks, wooden scaffold tied with rope, a ladder, a stack of planks, a bucket with a trowel, a tiny violet flag, scattered stones with grass between them')),
 ('Baustelle groß', 'baustelle_3', 'platzhalter/baustelle_3.png', modell('a larger fairy-tale building site covering 3 x 3 tiles', 'low wall of cream stone blocks, wooden scaffold tied with rope, a ladder, a wheelbarrow, a stack of planks, a tiny violet flag, scattered stones with grass between them')),
]
from grafikliste_cloud import eintraege; L += eintraege(modell, bogen)
t = ['# Grafikliste', '', 'Seit dem 30.12.2026 ist alles gemalt und im Spiel. Die Einträge unten bleiben als Vorbild für neue Bilder stehen.', 'Bei jedem Bild `files/stilvorlage.png` nur als Stilvorbild und `grafik/muehle2/muehle2_gemalt_v2.png` als fertiges Gebäude mit hochladen. Die Kennung im Spiel bleibt gleich, nur die Datei wird getauscht.', '']
for i, (n, k, b, p) in enumerate(L, 1): t += [f'## {i}. {n}', f'Kennung: `{k}`' + (f', Vorlage: `grafik/{b}`' if b else ''), '', '```', p, '```', '']
Path('spiel/GRAFIKLISTE.md').write_text('\n'.join(t), encoding='utf8', newline='\n'); print(len(L), 'Einträge')
