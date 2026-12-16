// भागवत १.१.१ का पदको प्रक्रिया Vidyut बाट निकाल्ने। प्रक्रियाका चरण सबै Vidyut कै हुन्।
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import {
    Vidyut, Gana, Krt, Lakara, Linga, Prayoga, Purusha, Vacana, Vibhakti,
    loadBundledData, ruleText, toDevanagari,
} from "@ambuda/vidyut-prakriya";

const v = new Vidyut();
loadBundledData(v);

const { Pum, Napumsaka: Nap } = Linga;
const { Prathama: V1, Dvitiya: V2, Trtiya: V3, Caturthi: V4, Panchami: V5, Sasthi: V6, Saptami: V7 } = Vibhakti;
const { Eka, Bahu } = Vacana;
const G = { [Pum]: "पुंलिङ्ग", [Nap]: "नपुंसकलिङ्ग" };
const C = { [V1]: "प्रथमा", [V2]: "द्वितीया", [V3]: "तृतीया", [V4]: "चतुर्थी", [V5]: "पञ्चमी", [V6]: "षष्ठी", [V7]: "सप्तमी" };
const N = { [Eka]: "एकवचन", [Bahu]: "बहुवचन" };

const sup = (stem, linga, vibhakti, vacana, pratipadika = { basic: stem }) => ({
    info: `${toDevanagari(stem)} · ${G[linga]} · ${C[vibhakti]} ${N[vacana]}`,
    run: () => v.deriveSubantas({ pratipadika, linga, vibhakti, vacana }),
});
const tin = (info, dhatu, lakara, vacana) => ({
    info,
    run: () => v.deriveTinantas({ dhatu, lakara, vacana, prayoga: Prayoga.Kartari, purusha: Purusha.Prathama }),
});
const lisp = (info, expression) => ({
    info,
    run: () => v.evaluateLisp(expression).blocks
        .flatMap((b) => b.sections)
        .flatMap((s) => (s.kind === "table" ? s.derivations.flat(2) : s.derivations)),
});

// तसिल् प्रत्ययान्त अव्यय (यतः, इतरतः)
const tas = (stem) => ({
    info: `${toDevanagari(stem)} + तसिल्`,
    run: () => {
        const tries = [
            `(sup (:tadDita (:prAtipadika ${stem}) tasi~l) puM praTamA eka)`,
            `(sup (:avyaya (:tadDita (:prAtipadika ${stem}) tasi~l)))`,
            `(tadDita (:prAtipadika ${stem}) tasi~l)`,
            `(sup (:tadDita (:sup (:prAtipadika ${stem}) napuMsaka paYcamI eka) tasi~l) napuMsaka praTamA eka)`,
        ];
        const all = [];
        for (const t of tries) {
            const r = v.evaluateLisp(t);
            const found = r.blocks.flatMap((b) => b.sections)
                .flatMap((s) => (s.kind === "table" ? s.derivations.flat(2) : s.derivations));
            console.log(`TRY ${t} => ${found.map((x) => x.text)} ${r.error ?? ""} ${r.warnings}`);
            all.push(...found);
        }
        return all;
    },
});

// [श्लोकमा देखिने पद, Vidyut ले बनाउनुपर्ने रूप (SLP1), कसरी]
const words = [
    ["जन्मादि", "janmAdi", sup("janmAdi", Nap, V1, Eka)],
    ["अस्य", "asya", sup("idam", Pum, V6, Eka)],
    ["यतः", "yataH", tas("yad")],
    ["अन्वयात्", "anvayAt", sup("anvaya", Pum, V5, Eka)],
    ["इतरतः", "itarataH", tas("itara")],
    ["अर्थेषु", "arTezu", sup("arTa", Pum, V7, Bahu)],
    ["अभिज्ञः", "aBijYaH", sup("aBijYa", Pum, V1, Eka, { krdanta: { dhatu: { aupadeshika: "jYA\\", gana: Gana.Kryadi, prefixes: ["aBi"] }, krt: Krt.ka } })],
    ["स्वराट्", "svarAw", sup("svarAj", Pum, V1, Eka, { krdanta: { dhatu: { aupadeshika: "rAjf~^", gana: Gana.Bhvadi }, krt: Krt.kvip, upapada: { stem: "sva" } } })],
    ["तेने", "tene", tin("तन् धातु · लिट् · प्रथम पुरुष एकवचन", { aupadeshika: "tanu~^", gana: Gana.Tanadi }, Lakara.Lit, Eka)],
    ["ब्रह्म", "brahma", sup("brahman", Nap, V2, Eka)],
    ["हृदा", "hfdA", sup("hfd", Nap, V3, Eka)],
    ["यः", "yaH", sup("yad", Pum, V1, Eka)],
    ["आदिकवये", "Adikavaye", sup("Adikavi", Pum, V4, Eka)],
    ["मुह्यन्ति", "muhyanti", tin("मुह् धातु · लट् · प्रथम पुरुष बहुवचन", { aupadeshika: "muha~", gana: Gana.Divadi }, Lakara.Lat, Bahu)],
    ["सूरयः", "sUrayaH", sup("sUri", Pum, V1, Bahu)],
    ["विनिमयः", "vinimayaH", sup("vinimaya", Pum, V1, Eka)],
    ["त्रिसर्गः", "trisargaH", sup("trisarga", Pum, V1, Eka)],
    ["धाम्ना", "DAmnA", sup("DAman", Nap, V3, Eka)],
    ["स्वेन", "svena", sup("sva", Nap, V3, Eka)],
    ["सत्यम्", "satyam", sup("satya", Nap, V2, Eka)],
    ["परम्", "param", sup("para", Nap, V2, Eka)],
];

// पदान्तका वैकल्पिक रूप (त्/द्, म्/अनुस्वार) एउटै मान्ने
const norm = (s) => s.replace(/s$/, "H").replace(/d$/, "t").replace(/M$/, "m").replace(/q$/, "w");

const out = {};
for (const [word, slp1, how] of words) {
    try {
        const found = how.run();
        const p = found.find((x) => x.text === slp1) ?? found.find((x) => norm(x.text) === slp1);
        if (!p) { console.log(`SKIP ${slp1}: got ${found.map((x) => x.text)}`); continue; }
        out[word] = {
            info: how.info,
            steps: p.history.map((s) => ({
                form: s.result.map((t) => t.text).filter(Boolean).map(toDevanagari).join(" + "),
                source: s.rule.source,
                code: s.rule.code,
                text: ruleText(s.rule) ? toDevanagari(ruleText(s.rule)) : null,
            })),
        };
        console.log(`OK ${slp1} ${p.history.length} ${p.history[0].rule.source}`);
    } catch (e) {
        console.log(`SKIP ${slp1}: ${e.message}`);
    }
}
if (!Object.keys(out).length) throw new Error("nothing derived");
mkdirSync(dirname(process.argv[2]), { recursive: true });
writeFileSync(process.argv[2], JSON.stringify(out));
