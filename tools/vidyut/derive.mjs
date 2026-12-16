// भागवत १.१.१ का शब्दको प्रक्रिया Vidyut बाट निकाल्ने
import { writeFileSync } from "node:fs";
import {
    Vidyut, Gana, Lakara, Linga, Prayoga, Purusha, Vacana, Vibhakti, ruleText, toDevanagari,
} from "@ambuda/vidyut-prakriya";

const vidyut = new Vidyut();
const slot = { prayoga: Prayoga.Kartari, purusha: Purusha.Prathama };

const words = [
    ["muhyanti", vidyut.deriveTinantas({ ...slot, dhatu: { aupadeshika: "muha~", gana: Gana.Divadi }, lakara: Lakara.Lat, vacana: Vacana.Bahu })],
    ["Adikavaye", vidyut.deriveSubantas({ pratipadika: { basic: "Adikavi" }, linga: Linga.Pum, vibhakti: Vibhakti.Caturthi, vacana: Vacana.Eka })],
    ["tene", vidyut.deriveTinantas({ ...slot, dhatu: { aupadeshika: "tanu~^", gana: Gana.Tanadi }, lakara: Lakara.Lit, vacana: Vacana.Eka })],
];

const out = words.map(([expected, prakriyas]) => {
    const p = prakriyas.find((x) => x.text === expected);
    if (!p) throw new Error(`${expected} not derived; got ${prakriyas.map((x) => x.text)}`);
    return {
        word: toDevanagari(expected),
        steps: p.history.map((s) => ({
            form: s.result.map((t) => t.text).filter(Boolean).map(toDevanagari).join(" + "),
            source: s.rule.source,
            rule: s.rule.code,
            text: ruleText(s.rule) ? toDevanagari(ruleText(s.rule)) : null,
        })),
    };
});

writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
for (const w of out) {
    console.log(`\n== ${w.word}`);
    for (const s of w.steps) console.log(`${s.rule}\t${s.text ?? s.source}\t${s.form}`);
}
