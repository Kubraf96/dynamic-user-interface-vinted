import aabenPakke from "./scenes/aaben-pakke.json";
import cardStacking1 from "./scenes/card-stacking-1.json";
import cardStacking2 from "./scenes/card-stacking-2.json";
import cardStacking3 from "./scenes/card-stacking-3.json";
import cardStacking4 from "./scenes/card-stacking-4.json";
import cardStackingIntro from "./scenes/card-stacking-intro.json";
import cardStackingUd from "./scenes/card-stacking-ud.json";
import foersteKoeb from "./scenes/foerste-koeb.json";
import foersteKoebIntro from "./scenes/foerste-koeb-intro.json";
import gennemTidOgRum from "./scenes/gennem-tid-og-rum.json";
import hoejdepunktIntro from "./scenes/hoejdepunkt-intro.json";
import hurtigsteSalg from "./scenes/hurtigste-salg.json";
import hurtigsteSalgIntro from "./scenes/hurtigste-salg-intro.json";
import hurtigsteSalgOverlay from "./scenes/hurtigste-salg-overlay.json";
import hurtigsteSalgSpinner from "./scenes/hurtigste-salg-spinner.json";
import intro from "./scenes/intro.json";
import klar from "./scenes/klar.json";
import klippetPakke from "./scenes/klippet-pakke.json";
import lukketPakke from "./scenes/lukket-pakke.json";
import onFire from "./scenes/on-fire.json";
import onFireIntro from "./scenes/on-fire-intro.json";
import personlighed from "./scenes/personlighed.json";
import personlighedIntro from "./scenes/personlighed-intro.json";
import sikkeEtAar from "./scenes/sikke-et-aar.json";
import tidsmaskine from "./scenes/tidsmaskine.json";
import tidsmaskine2023 from "./scenes/tidsmaskine-2023.json";
import urTilbage from "./scenes/ur-tilbage.json";
import velkommen from "./scenes/velkommen.json";
import viSes from "./scenes/vi-ses.json";
import viSesIntro from "./scenes/vi-ses-intro.json";

const flyOutEase = [0.55, -0.25, 0.75, 0.45];
const dissolve = (seconds) => ({ dissolve: seconds });

// The prototype connections from Figma:
//   after   – seconds until the next scene starts by itself (otherwise the viewer taps)
//   skippable – the viewer can also tap to the next scene before `after` has passed
//   next    – how the next scene is brought in (default: instantly)
//   exit    – tracks that fly the scene's card out before the next scene starts
//   overlay – a scene that dissolves in on top
export const flow = [
  { id: "intro", scene: intro, after: 3.5 },
  {
    id: "velkommen",
    scene: velkommen,
    exit: {
      duration: 0.45,
      tracks: [
        { prop: "y", op: "add", keys: [[0, 0, "linear"], [0.45, 900, flyOutEase]] },
        { prop: "rotate", op: "add", keys: [[0, 0, "linear"], [0.45, -7.97, flyOutEase]] },
      ],
    },
  },
  {
    id: "klar",
    scene: klar,
    exit: { duration: 0.45, tracks: [{ prop: "y", op: "add", keys: [[0, 0, "linear"], [0.45, 556, flyOutEase]] }] },
  },
  { id: "foerste-koeb-intro", scene: foersteKoebIntro },
  { id: "ur-tilbage", scene: urTilbage },
  { id: "foerste-koeb", scene: foersteKoeb },
  { id: "hoejdepunkt-intro", scene: hoejdepunktIntro },
  { id: "hurtigste-salg-intro", scene: hurtigsteSalgIntro },
  { id: "hurtigste-salg-spinner", scene: hurtigsteSalgSpinner, after: 6.1, skippable: true },
  { id: "hurtigste-salg", scene: hurtigsteSalg, overlay: hurtigsteSalgOverlay },
  { id: "on-fire-intro", scene: onFireIntro },
  { id: "on-fire", scene: onFire },
  { id: "personlighed-intro", scene: personlighedIntro },
  { id: "lukket-pakke", scene: lukketPakke },
  { id: "klippet-pakke", scene: klippetPakke },
  { id: "aaben-pakke", scene: aabenPakke },
  { id: "personlighed", scene: personlighed, next: dissolve(0.4) },
  { id: "card-stacking-intro", scene: cardStackingIntro },
  { id: "card-stacking-1", scene: cardStacking1 },
  { id: "card-stacking-2", scene: cardStacking2 },
  { id: "card-stacking-3", scene: cardStacking3 },
  { id: "card-stacking-4", scene: cardStacking4 },
  { id: "card-stacking-ud", scene: cardStackingUd, after: 1 },
  { id: "tidsmaskine", scene: tidsmaskine },
  { id: "gennem-tid-og-rum", scene: gennemTidOgRum, after: 4, skippable: true, next: dissolve(0.2) },
  { id: "tidsmaskine-2023", scene: tidsmaskine2023 },
  { id: "sikke-et-aar", scene: sikkeEtAar },
  { id: "vi-ses-intro", scene: viSesIntro, after: 3.5 },
  { id: "vi-ses", scene: viSes, last: true },
];

const imagesIn = (layers) => layers.flatMap((layer) => [...(layer.images ?? []).map(({ src }) => src), ...imagesIn(layer.children ?? [])]);

export const flowImages = [...new Set(flow.flatMap(({ scene, overlay }) => imagesIn([...scene.layers, ...(overlay?.layers ?? [])])))];
