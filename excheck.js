/* ==========================================================
   CHECK MY ANSWER — Grade 10 Design and Grade 10 IT, Criteria A–D
   Every optional strand exercise ("Exercise · …") gets a "Check my answer"
   button. It reads what the student typed and shows:
     ✅ what already meets the question
     🔧 what is missing or weak, and exactly how to fix it
     💡 the key idea behind the question (closes the knowledge gap)
     ➡️ how to use it in the criterion task that follows
   It never grades and never counts: exercises stay practice only.
   Also adds a short typed exercise to the top of every G10 IT strand
   (Game Development, Networks, Harvest Hub), which only had multiple-choice
   practice before. They are optional, never downloaded or handed in.
   ========================================================== */
(function(){
"use strict";

/* ---------------- text helpers ---------------- */
const flat = v => Array.isArray(v) ? v.map(r => Array.isArray(r) ? r.join(" | ") : String(r || "")).join("\n") : String(v || "");
const wc = s => { try { if (typeof LIT !== "undefined" && LIT.count) return LIT.count(s); } catch(e){} return (String(s).match(/[A-Za-z][A-Za-z'’-]*/g) || []).length; };
const litProblem = s => { try { if (typeof LIT !== "undefined" && LIT.problem) return LIT.problem(s) || ""; } catch(e){} return ""; };
const n = (re, s) => (String(s).match(new RegExp(re.source, re.flags.replace("g", "") + "g")) || []).length;
const some = (s, ...res) => res.filter(r => r.test(s)).length;
const qmarks = s => (String(s).match(/\?/g) || []).length;
/* how many separate points: numbered lines, bullets, (1)…, or first/second/third… */
const points = s => Math.max(
  n(/(^|\n|\s)\(?\d{1,2}[).:]\s/, s) + n(/(^|\n)\s*[-•*]\s/, s),
  n(/\b(first(ly)?|second(ly)?|third(ly)?|fourth(ly)?|fifth|finally|another|also|in addition|moreover)\b/i, s),
  String(s).split(/\n+/).filter(l => wc(l) >= 3).length);

/* ---------------- what good answers contain ---------------- */
const R = {
  reason:   /\b(because|so that|therefore|this means|which means|as a result|since|due to|leads? to|led to|results? in|consequently|this shows|this is why|that is why|in order to)\b/i,
  evidence: /(\d+(\.\d+)?\s?(%|percent|per cent|million|billion|thousand|tonnes?|kg)\b|\b\d{2,}\b|\bstatistic|\bsurvey|according to|\bdata (shows?|from|says)|\bstud(y|ies)\b|\breport\b|research (shows|found|says))/i,
  sourceW:  /(according to|\bsources?\b|\breferences?\b|https?:|www\.|\.org|\.gov|\.com|\breport (by|from)|\bsurvey (by|of|from)|\bstudy (by|from)|\bwebsite\b|\bpublished\b)/i,
  sourceA:  /(\(\s*[A-Z][^)]{1,60}\d{4}\s*\)|\b(UN|UNEP|FAO|WHO|UNICEF|OECD|BBC|Statista|Newzoo|Ofcom|Pew|ITU|Cisco|NCSC|Kaspersky|ESA|PEGI|IBM|Verizon|WRAP|WWF|CNN|Reuters|Gulf News|The National|Khaleej Times)\b)/,
  who:      /\b(aged?|ages|years? old|\d+\s?[–-]\s?\d+|child(ren)?|kids|teen(ager)?s?|students?|famil(y|ies)|households?|staff|users?|players?|gamers?|customers?|clients?|teachers?|volunteers?|farmers?|librar(y|ian)s?|parents|elderly|beginners?|employees?|visitors?|guests?|residents?|consumers?|people (who|with|in|on))\b/i,
  consequence: /\b(if nothing|without (a|an|this|it|the)|otherwise|will (continue|keep|lose|waste|be|stay|get)|could (lose|be|lead|cause|stop)|risk|impact|effect|consequence|leads? to|results? in|cost(s)? (them|the|money)|harm)\b/i,
  compare:  /\b(whereas|however|but|on the other hand|compared|than|unlike|while|instead|in contrast)\b/i,
  judge:    /\b(most|best|strongest|weakest|least|overall|in my (view|opinion)|I (think|believe|would|conclude|judge|choose|recommend)|therefore|the better|is better|is stronger)\b/i,
  both:     /\b(on the other hand|however|although|whereas|others (argue|say|think|believe)|some (people|argue|say|believe)|critics|supporters|opponents|in favour|against)\b/i,
  example:  /\b(for example|for instance|e\.g\.?|such as|an example|like the|like when|one example)\b/i,
  measure:  /(\d+(\.\d+)?\s?(%|mm|cm|m\b|kg|g\b|s\b|secs?|seconds?|minutes?|mins?|hours?|hrs?|mbps|gbps|gb|mb|aed|dhs|dirhams?|usd|\$|£|€|px|clicks?|taps?|times|devices|testers|players|users|people|stars?|levels?|fps|days?|weeks?|months?|years?|pings?|replies|steps|records?|errors?|points?|rows?)\b|\d+\s?\/\s?\d+|\bout of \d+|\b(at least|no more than|under|over|less than|more than|within|maximum|minimum|max|min|fewer than|up to)\s+\d+|[<>≤≥]\s?\d+)/i,
  test:     /\b(test(ed|ing)?|measur(e|ed|ing)|tim(e|ed|ing)|count(ed|ing)?|survey(ed)?|ask(ed|ing)?|interview(ed)?|observ(e|ed|ing)|ping(ed|ing)?|check(ed|ing)?|record(ed|ing)?|playtest(ed|ing)?|questionnaire|weigh(ed|ing)?|stopwatch|rat(e|ing)|scor(e|ed|ing)|speed ?test|load(ed|ing)?|drop(ped)? test)\b/i,
  primary:  /\bprimary\b/i, secondary: /\bsecondary\b/i,
  openQ:    /\b(how|why|what|which|to what extent|who|when|where|how many|how much|how often|how long)\b/i,
  time:     /\b\d+(\.\d+)?\s?(min|mins|minutes?|lessons?|hours?|hrs?|h|secs?|seconds?|periods?)\b/i,
  tool:     /\b(tinkercad|scratch|makecode|arcade|figma|canva|packet tracer|excel|google sheets|sheets|spreadsheet|word|ruler|try ?square|saw|drill|glue|hot glue|laser|3d print\w*|clipchamp|photoshop|router|switch|firewall|cli|microsoft forms|forms|airtable|database|software|pencil|craft knife|cutting mat|stopwatch|python|block|sprite editor)\b/i,
  quality:  /\b(check|measure|inspect|compare|test|accurate|accuracy|tolerance|within|±|acceptable|limit|quality|verify|confirm)\b/i,
  ifFail:   /\b(if (it|this|not|the|they)|otherwise|redo|re-?do|fix|adjust|correct|repeat|replace|re-?cut|try again|re-?make|re-?configure|re-?test|sand|trim)\b/i,
  verb:     /\b(cut|drag|click|select|set|type|add|join|glue|drill|configure|assign|enter|create|insert|draw|measure|mark|code|program|attach|connect|place|import|export|duplicate|resize|name|label|sand|paint|print|upload|build|write|link|format|apply)\b/i,
  safety:   /\b(safe|safety|safely|risk|hazard|goggles|gloves|supervis\w*|injur\w*|burn|mistake|error|careful|carefully|avoid|wrong|bug|crash)\b/i,
  cause:    /\b(because|caused by|due to|likely|might be|may be|probably|possibly|could be|the reason|the cause|this happened)\b/i,
  impact:   /\b(users?|players?|client|staff|famil(y|ies)|audience|people|customers?|children|students?|visitors?|volunteers?|farmers?)\b[^.]{0,80}\b(would|will|can|could|may|might|feel|get|lose|be able|struggle|benefit|safer|faster|easier|harder)\b/i,
  change:   /\b(change|replace|add|increase|reduce|lower|raise|redesign|move|swap|switch|remove|upgrade|use (a|an|\d)|from .{1,40} to)\b/i,
  testLink: /\b(test\s?\d+|test result|results? (show|showed)|failed|fail|scored|only \d+|\d+ (of|out of) \d+|\d+\s?%|\bpartly met\b|\bnot met\b)\b/i,
  how:      /\b(by (using|adding|changing|setting|making|replacing|reducing|increasing)|using|I would|we would|step|first|then)\b/i,
  rewrite:  /\b(rewrite|rewritten|better version|improved version|instead|a stronger|my version|new version|could say|should say|should be)\b|["“][^"”]{20,}["”]/i,
  label:    /\b(label|annotat\w*|arrow|key|caption|title)\b/i,
  feedback: /\b(feedback|said|told|liked|prefer\w*|chose|commented|response|answers?|quote|record(ed|ing)?|survey|interview)\b/i
};
const ACCESS = [/\b(aesthetic\w*|look|colou?rs?|style|appearance|font|theme|visual)\b/i, /\b(cost|price|budget|afford\w*|aed|dhs|dirhams?|\$|£|cheap)\b/i, /\b(client|customer|user|audience|player|staff|famil\w*|volunteer|people)\b/i,
  /\b(environment\w*|sustainab\w*|recycl\w*|energy|waste|eco|carbon|lifespan|repair\w*)\b/i, /\b(size|dimension\w*|mm|cm|screen|resolution|devices?|users? at once|capacity|storage|scale)\b/i,
  /\b(safe\w*|secur\w*|privacy|password|encrypt\w*|firewall|age rating|pegi|harm)\b/i, /\b(function\w*|feature\w*|purpose|must (be able|let|allow)|allows?|lets)\b/i,
  /\b(material\w*|software|hardware|platform|router|switch|cable|wood|plastic|card|engine|tool|spreadsheet|database|technology)\b/i];
const accessN = s => ACCESS.filter(r => r.test(s)).length;

/* a check = { ok: shown when met, fix: shown when not met, t: test(text, value) } */
const C = (ok, fix, t) => ({ ok, fix, t: typeof t === "function" ? t : (s => t.test(s)) });
const all3 = (re1, re2, re3) => s => re1.test(s) && re2.test(s) && re3.test(s);

/* ---------------- reusable checks by skill ---------------- */
const K = {
  reasons3: C("You gave three separate reasons, as the question asks.", "Give THREE separate reasons, each on its own line (1, 2, 3), so each problem is clear.", s => points(s) >= 3),
  who:      C("You name who is affected, so the problem has a real audience.", "Say exactly WHO is affected (age, role, situation). \"People\" or \"everyone\" is too general for MYP 5.", R.who),
  evidence: C("You support the point with evidence (a number, statistic or finding).", "Add evidence: a statistic, a survey result or a finding with a number. Opinions alone do not justify a need.", R.evidence),
  source:   C("You say where the evidence comes from.", "Name the source of your evidence (organisation, report or website, and year if you can). Unsourced facts lose marks in Criterion A.", s => R.sourceW.test(s) || R.sourceA.test(s)),
  why:      C("You explain WHY, using linking words like \"because\" or \"this means\".", "Explain why, not just what: add \"because…\", \"this means…\" or \"as a result…\" after each main point.", R.reason),
  conseq:   C("You explain what happens if nothing changes.", "Add the consequence: what will happen to these people if nothing is done? This is what turns a description into a justification.", R.consequence),
  rewrite:  C("You wrote an improved version, not just a criticism.", "After explaining what is wrong, write your OWN improved version (start it with \"A stronger version would be: …\").", R.rewrite),
  compare:  C("You compare the options instead of describing them one by one.", "Compare directly: use \"whereas\", \"however\" or \"more … than\" to show how the options differ.", R.compare),
  judge:    C("You reach a clear judgement or conclusion.", "Finish with a clear judgement: which is best (or what you conclude), and the reason why.", R.judge),
  example:  C("You use an example to support your point.", "Add a specific example (\"for example…\") so your point is concrete, not general.", R.example),
  both:     C("You consider more than one side.", "Argue BOTH sides: what supporters say, and what critics say (\"However, others argue…\").", R.both),
  view:     C("You give your own justified view.", "End with your own view and justify it: \"In my view… because…\".", s => /\b(in my (view|opinion)|I (think|believe|would argue|conclude|agree|disagree)|my view)\b/i.test(s) && R.reason.test(s)),
  measure:  C("You use numbers and units, so it can be measured.", "Make it measurable: add a number and a unit (e.g. \"under 30 seconds\", \"at least 4 of 5 players\", \"20 Mbps\", \"AED 150\").", R.measure),
  measure2: C("You give measurable targets with numbers in more than one place.", "Every requirement needs its own number or yes/no target, not just one of them.", s => n(/\d+/, s) >= 3),
  test:     C("You say how it will be tested.", "Say how it will be tested: the method (time it, count it, survey, ping, playtest) and who tests it.", R.test),
  testers:  C("You say how many people test it, and who.", "Say how many testers and who they are (e.g. \"5 players from my target audience\"). One friend is not enough evidence.", /\b\d+\s+(testers?|people|users?|players?|students?|staff|members?|volunteers?|participants?|classmates?|peers?|pcs?|devices?|laptops?)\b/i),
  success:  C("You give a success indicator (what counts as a pass).", "Add a success indicator: what result counts as a pass? (e.g. \"pass = all 5 finish in under 2 minutes\").", /\b(pass|success|succeed|met|if (at least|all|\d)|target|goal|acceptable)\b/i),
  data:     C("You say what data you will collect.", "Say what data you will record (times, scores, ratings, number of errors, replies) so you can compare results.", /\b(record|data|time|score|rating|results?|number of|count|errors?|replies|%|table|spreadsheet|chart)\b/i),
  questions3: C("You wrote at least three research questions.", "Write at least THREE questions, each ending with a question mark.", s => qmarks(s) >= 3),
  openQ:    C("Your questions are open (how, why, what, which) so they give useful detail.", "Use open questions that start with How, Why, What or Which. Yes/no questions give you very little to design from.", s => n(R.openQ, s) >= 3),
  primSec:  C("You say which research is primary and which is secondary.", "Label each question PRIMARY (you collect it: survey, interview, observation, test) or SECONDARY (already published).", s => R.primary.test(s) && R.secondary.test(s)),
  method:   C("You say how you would find each answer.", "Say HOW you will find each answer: survey, interview, observation, website, report, test.", /\b(survey|interview|observ\w*|questionnaire|website|report|article|book|measure|test|forms?|search|visit|ask)\b/i),
  priority: C("You rank the items (High, Medium, Low).", "Rank every item High, Medium or Low priority.", s => n(/\b(high|medium|low)\b/i, s) >= 3),
  steps:    C("Your steps are precise actions, not vague instructions.", "Use precise action verbs (cut, set, drag, configure, enter, measure) so another student knows exactly what to do.", s => n(R.verb, s) >= 3),
  time:     C("You give a time for the steps.", "Add a time for every step (e.g. \"15 min\", \"1 lesson\"). A SMART plan is always timed.", R.time),
  tool:     C("You name the tools, materials or software.", "Name the exact tool, material or software for each step (e.g. Tinkercad, MakeCode Arcade, Packet Tracer, Excel, a try square).", R.tool),
  quality:  C("You include a quality check.", "Add a quality check: what you will measure or test to know the step is done properly.", R.quality),
  limit:    C("You give an acceptable limit, so the check is objective.", "Give an acceptable limit with a number (e.g. \"within ±2 mm\", \"0 errors\", \"loads in under 3 s\").", /(±|\bwithin\b|\bno more than\b|\bunder\b|\bless than\b|\bat least\b|\bmaximum\b|\bminimum\b|\b0 errors?\b|\btolerance\b)/i),
  ifFail:   C("You say what you will do if it fails.", "Say what you will do if the check fails (redo, adjust, fix, re-test).", R.ifFail),
  safety:   C("You name the risk or common mistake.", "For each skill, name the risk or common mistake (what could go wrong).", R.safety),
  cause:    C("You suggest a likely cause.", "Suggest a likely cause of the result (\"this is probably because…\").", R.cause),
  impact:   C("You explain what it means for the users.", "Explain what the result means for the real users or client (would they be safe, happy, faster, able to use it?).", s => R.impact.test(s) || /\b(for (the )?(users?|players?|client|staff|families|audience|people))\b/i.test(s)),
  change:   C("You say exactly what changes.", "Say exactly WHAT changes (replace…, increase from … to …, add…). \"Make it better\" is not specific.", R.change),
  how:      C("You explain how you would carry it out.", "Explain HOW you would do it (the steps, tool or setting).", R.how),
  testLink: C("You link it to a test result.", "Link it to a test result (\"Test 3 showed only 2 of 5…\"). Improvements must come from evidence.", R.testLink),
  labels:   C("You mention labels and annotations.", "Mention labels and annotations: what each part is called and why it is designed that way.", R.label),
  feedbackEv: C("You explain how the feedback would be recorded as evidence.", "Say how you would RECORD the feedback as evidence (survey link with responses, audio or video recording, screenshot of an email and reply).", /\b(record\w*|screenshot|survey|forms?|email|video|audio|written|signed|link|responses?|quotes?)\b/i),
  why3:     C("You justify each point with a reason.", "Give a reason for every point, not just the first one: aim for \"because…\" in each.", s => n(R.reason, s) >= 2)
};

/* ---------------- Grade 10 Design (A Future with Resilient Design) ---------------- */
const RULES = {
  a1ex: { c:[ C("You discuss all three products.", "Cover ALL three: the single-use plastic bottle, the repairable reusable bottle and the modular water filter.", s => some(s, /single|plastic|disposable/i, /reusable|repairable/i, /filter|modular/i) >= 3),
      C("You say what problem each product addresses.", "For each product, say the problem it addresses (e.g. access to clean water, plastic waste, cost over time).", /\b(problem|address\w*|solves?|reduces?|tackles?|prevents?|provides?|gives)\b/i),
      C("You say who benefits.", "Say WHO benefits from each one (e.g. travellers, families with unsafe tap water, the environment, low-income households).", R.who),
      C("You judge which is the most resilient and give a reason.", "Choose the MOST resilient and justify it: which keeps working when circumstances change (parts break, needs change, money is short)?", s => /resilien/i.test(s) && R.reason.test(s) && R.judge.test(s)),
      C("You identify extra information a designer would need.", "Say what extra information you would need before designing (e.g. cost over a year, lifespan, who has access to clean water, user survey).", /\b(information|data|need to know|find out|research|survey|cost|lifespan|how long|how many|evidence)\b/i) ],
    gap: "Resilience means a product keeps working when circumstances change: it can be repaired, adapted or upgraded instead of thrown away. A strong analysis always moves from WHAT it is → WHAT problem it addresses → WHO benefits → a JUDGEMENT with a reason → what EVIDENCE is still missing.",
    use: "A.i: describe your own problem with the same chain: the problem, who it affects, why current solutions are not resilient enough, and the evidence (with sources) that proves it." },
  a1ex2: { c:[ K.reasons3,
      C("You point out that there is no evidence.", "One reason must be the lack of EVIDENCE: no statistic, survey or source supports the claim.", /\b(no|without|lacks?|missing|not any|doesn'?t (give|have|use|include))\b[^.]{0,40}\b(evidence|data|statistic|source|numbers?|research|proof)\b/i),
      C("You point out that no specific audience is named.", "One reason must be that no specific audience is named: WHO throws furniture away, and who is affected?", /\b(who|audience|user|client|specific (people|group)|target)\b/i),
      C("You point out that the need is not linked to the product.", "Explain that \"I want to make a storage product\" does not show why storage solves the problem: the need and the solution are not linked.", /\b(link|connect|why (storage|this product)|solution|jump|does not (show|explain) why|not (linked|connected))\b/i),
      Object.assign({}, K.rewrite), K.evidence, K.source ],
    gap: "A NEED is justified only when you show: a specific group of people + a problem they really have + evidence it is real (with a source) + why a design solution is the right response. Opinions (\"this is bad\") do not justify anything.",
    use: "A.i: check your own justification against these four parts before you write it. Every claim needs a source." },
  a2ex: { c:[ K.questions3, K.openQ,
      C("Your questions are specific (they name a user, place, product or number).", "Make each question specific: name the audience, place or product (e.g. \"How often do families in small flats in Dubai replace storage furniture?\").", s => R.who.test(s) || /\b(dubai|uae|school|flat|home|famil|in (my|the) )/i.test(s)),
      K.primSec,
      C("You explain why primary or secondary suits each question.", "Explain WHY primary or secondary suits each question (e.g. \"secondary, because a published report has reliable national data\").", s => (R.primary.test(s) || R.secondary.test(s)) && R.reason.test(s)) ],
    gap: "Strong research questions are open (How/Why/What/Which), specific to your audience and useful for design decisions. PRIMARY research = data you collect yourself (survey, interview, test). SECONDARY = what others have already published.",
    use: "A.ii: write your own research questions this way, label each primary or secondary, and say why you need the answer." },
  a3ex: { c:[
      C("You identify a strength.", "Identify a STRENGTH of the Fairphone and explain why it matters.", /\b(strength|advantage|benefit|good|positive|works well)\b/i),
      C("You identify a limitation.", "Identify a LIMITATION (e.g. higher price, fewer features, parts availability) and explain its effect.", /\b(limitation|weakness|disadvantage|drawback|problem|however|but|expensive|cost)\b/i),
      C("You comment on resilience.", "Comment on RESILIENCE: does it keep working when a part breaks? (replaceable battery, screen, repair guides)", /\b(resilien\w*|repair\w*|replac\w*|last\w*|durab\w*|lifespan)\b/i),
      C("You comment on adaptability.", "Comment on ADAPTABILITY: can it change with the user's needs (upgrade the camera, swap modules)?", /\b(adapt\w*|upgrad\w*|modul\w*|swap\w*|change\w*)\b/i),
      C("You draw a conclusion a designer could use.", "Finish with ONE conclusion a designer could use in their own work (\"This shows designers that…\").", /\b(conclu\w*|designers? (could|can|should)|I (would|could|will)|this shows|lesson|learn\w*|therefore)\b/i), K.why ],
    gap: "DESCRIBING says what something is. ANALYSING explains strengths and limitations, WHY they happen, and what that means. In this unit always analyse resilience (survives disruption) and adaptability (changes with needs).",
    use: "A.iii: analyse each existing product with strength → limitation → resilience → adaptability → conclusion for your design." },
  a4ex: { c:[
      C("You identify what is missing or too general.", "Name exactly which checklist points are missing or too general (e.g. no evidence, no named audience details, no measurable goal).", /\b(missing|does not|doesn'?t|lacks?|no |too (general|vague)|not (clear|specific|enough))\b/i),
      C("You notice the research is not specific or sourced.", "Point out that \"research indicates\" is too vague: which research, which source, what figure?", /\b(source|evidence|which research|statistic|data|referenc\w*|cite)\b/i),
      C("You ask for measurable detail.", "Ask for measurable detail: budget, sizes, lifespan, number of users or compartments.", /\b(measur\w*|number|budget|cost|size|dimension\w*|how (many|much|long)|specific)\b/i),
      C("You say what would lift it to the 7–8 band.", "Say exactly what would lift it to 7–8: add sourced evidence, precise audience details, constraints and clear success criteria.", /\b(7|8|top|higher|band|lift|improve|stronger|to reach|add|include)\b/i),
      K.who ],
    gap: "A 7–8 design brief summarises the analysis of your research: a precise audience, the evidenced problem, the key findings from existing products, the constraints (cost, size, materials) and what success will look like. Every claim is backed by research from A.i–A.iii.",
    use: "A.iv: run your own brief through the 10-point checklist before you hand it in." },
  b1ex: { table:true, c:[
      C("You completed all three rows.", "Complete all three rows: cheap, easy to use and strong.", (s, v) => Array.isArray(v) && v.filter(r => (r || []).filter(x => String(x || "").trim()).length >= 2).length >= 3),
      C("Every success criterion has a number.", "Put a number in EVERY success criterion (e.g. \"costs under AED 150\", \"set up in under 5 minutes\", \"holds 10 kg\").", (s, v) => Array.isArray(v) && v.length >= 3 && v.slice(0, 3).every(r => /\d/.test(String((r || [])[1] || "")))),
      C("Every row has a real test.", "Describe a real test for every row: what you will do, measure or count (e.g. \"load it with 10 kg for 24 hours\").", (s, v) => Array.isArray(v) && v.slice(0, 3).every(r => R.test.test(String((r || [])[2] || "")) || R.measure.test(String((r || [])[2] || "")))),
      C("The cost criterion uses money.", "\"Cheap\" needs a price limit in money (AED) and who it must be affordable for.", /\b(aed|dhs|dirhams?|\$|£|€|cost|price|budget)\b/i),
      C("Ease of use is measured with time, steps or users.", "\"Easy to use\" needs a measure: time to complete a task, number of steps, or how many users succeed without help.", /\b(seconds?|minutes?|mins?|steps?|without help|users?|people|out of)\b/i),
      C("Strength is measured with a load or force.", "\"Strong\" needs a load, force or durability test (kg, number of drops, cycles).", /\b(kg|load|weight|drops?|cycles?|newtons?|force|hold\w*)\b/i) ],
    gap: "A specification is only useful if it can be TESTED in Criterion D. Each point needs: a clear area → a measurable success criterion (number + unit) → a test that proves it. Vague words (cheap, easy, strong, nice) must be replaced with numbers.",
    use: "B.i: write every one of your 10+ specification points this way, and link each to evidence from Criterion A." },
  b3ex: { c:[
      C("You notice the totals are very close.", "Point out how close the totals are (88, 84, 80): a few points is a small difference and could change with different scores.", /\b(close|small|only \d|4 points|difference|similar|narrow)\b/i),
      C("You mention weighting: some criteria matter more.", "Explain weighting: some criteria (e.g. safety, cost for low-income families) matter far more than others, so a high total can hide a serious weakness.", /\b(weight\w*|important|matter\w* more|priorit\w*|critical|essential|key)\b/i),
      C("You list other things a designer must consider.", "Name other factors: client feedback, feasibility, cost, time, materials, risks, resilience over time.", s => some(s, /client|user|feedback/i, /feasib|time|skills?|resources?/i, /cost|budget|material/i, /risk|safe/i, /resilien|adapt|sustainab/i) >= 2),
      K.judge, K.why ],
    gap: "A decision matrix is a TOOL, not the decision. Designers also check weighting (what matters most), close scores, feasibility, risks and what the client actually prefers before choosing.",
    use: "B.iii: justify your chosen concept using the matrix AND client feedback, feasibility and your most important specifications." },
  b4ex: { c:[
      C("Your list covers many different kinds of information.", "List more kinds of information: sizes, materials, parts list, screens or views, assembly order, colours or finishes, data, roles.", s => some(s, /size|dimension|mm|cm|measure/i, /material|wood|plastic|card|fabric/i, /screen|view|page|layout|interface/i, /step|order|sequence|assembl/i, /data|information|text|content/i, /role|who/i, /colou?r|finish|font|style/i, /joint|fix|connect|join|attach/i, /tool|machine|software/i) >= 5),
      C("You include measurements with units.", "Include measurements with units (mm, cm, px), because a builder cannot guess sizes.", /\b(units?|mm|cm|px|measurements?|dimensions?)\b/i),
      C("You think about how parts connect.", "Say how the parts connect or fit together (joints, fixings, links between screens).", /\b(joint|connect|fit|join|attach|link|fix\w*|assembl\w*)\b/i),
      C("You make it complete enough that nobody has to ask you.", "Check the peer test: could someone build it WITHOUT asking you anything? Add anything they would still need to ask.", s => points(s) >= 5) ],
    gap: "Planning drawings (B.iv) pass the PEER TEST: someone else could make the solution from them alone. That needs every part labelled, every size with units, materials/technology named and the way it goes together.",
    use: "B.iv: tick the 4 planning-drawing checks above your upload only when your drawing truly passes the peer test." },
  c1ex: { c:[
      C("You explain why the plan cannot be followed.", "Explain why another student could not follow it: no details of what, how, with what, or how long.", /\b(vague|not (specific|clear|detailed)|no (time|detail|materials?|tools?)|doesn'?t (say|explain|tell)|unclear|what thing|which parts?)\b/i),
      K.steps, K.tool, K.time,
      C("Your rewritten step names the material or resource.", "Name the material or resource used in step 1 (e.g. \"300 × 200 mm, 9 mm plywood\").", /\b(material\w*|wood|ply\w*|card\w*|plastic|mdf|acrylic|fabric|file|template|resource|software|tinkercad|figma|canva)\b/i),
      K.quality ],
    gap: "A logical plan is a set of precise instructions: TASK + RESOURCES (materials, tools, software) + SKILL + TIME + QUALITY CHECK in every step. If a classmate would have to ask \"how?\" or \"with what?\", the step is not detailed enough.",
    use: "C.i: write each step of your own plan with all five parts. Aim for 12+ steps." },
  c2ex: { c:[
      C("You name three technical skills.", "Name THREE specific technical skills (e.g. measuring and cutting, joining, 3D modelling, prototyping in Figma).", s => points(s) >= 3 || n(/\b(skill|cutting|measuring|joining|gluing|drilling|modelling|coding|editing|prototyping|soldering|sanding|3d printing|wireframing)\b/i, s) >= 3),
      K.safety,
      C("You explain how to do each skill safely and accurately.", "For each skill, explain HOW you will do it safely and accurately (equipment, technique, supervision, checking).", s => /\b(safe\w*|accurate\w*|carefully|goggles|clamp|supervis\w*|measure twice|check|guide|template)\b/i.test(s) && R.how.test(s)),
      K.why ],
    gap: "Criterion C.ii rewards ADVANCED technical skills shown with evidence. Knowing the common mistakes and safety risks of each skill before you start is part of demonstrating that skill.",
    use: "C.ii: show these skills in your making evidence, with dated photos or screenshots linked to plan steps." },
  c3ex: { c:[
      C("You chose a specific step from your plan.", "Say which step from your plan you are checking (e.g. \"Step 4: cutting the side panels\").", /\b(step|stage)\s?\d*\b/i),
      C("You say what you will measure or test.", "Say exactly what you will measure or test (length, angle, fit, load time, alignment).", R.quality),
      K.limit, K.ifFail ],
    gap: "Quality control = a measurable check + an acceptable limit + an action if it fails. Without a limit (e.g. ±2 mm) a check is only an opinion.",
    use: "C.i and C.iii: add a quality check to your plan steps, and show in your evidence that you carried them out." },
  c4ex: { c:[
      C("You classify the painting move as a PLAN change.", "Item (2), moving painting from Lesson 15 to 16, changes only WHEN you do something: it is a PLAN change.", s => /(\(?2\)?|paint\w*|lesson 1[56])[^\n]{0,100}\bplan\b/i.test(s) || /\bplan change[^\n]{0,100}(\(?2\)?|paint\w*)/i.test(s)),
      C("You classify the board and login changes as DESIGN changes.", "Items (1) the thicker board and (3) removing the login screen change the solution itself: they are DESIGN changes.", s => /\bdesign\b/i.test(s) && /\b(board|12 ?mm|9 ?mm|joint|login|log-?in|screen)\b/i.test(s)),
      C("You explain the evidence needed.", "Say what evidence justifies each one: the cracked-joint test result, user feedback about the slow login, the new timing.", /\b(evidence|test\w*|feedback|users? (found|said)|crack\w*|photo|result|record\w*)\b/i),
      K.why ],
    gap: "A DESIGN change alters the solution itself (materials, features, layout). A PLAN change alters how or when you make it (order, timing, method). Both must be justified with evidence, and the best changes are improvements.",
    use: "C.iv: label each change in your changes log as design or plan, and justify it with evidence (tests, feedback, photos)." },
  d1ex: { c:[
      C("You explain why the original test is weak.", "Explain why \"ask if they like it\" is weak: it is an opinion, not measurable, not linked to a specification and easily biased.", /\b(opinion|subjective|bias\w*|vague|not measur\w*|yes\/no|like it|polite|friends?|no data|not linked)\b/i),
      K.test, K.testers, K.data, K.success ],
    gap: "A strong test plan states: which specification it tests → the method → who tests it and how many → the data collected → the success indicator (what counts as a pass). Opinions only count when they are collected as data (e.g. a 1–5 rating from 5 users).",
    use: "D.i: write your 6+ tests this way, one for each key specification point." },
  d2ex: { c:[
      C("You judge it correctly as NOT met.", "8 kg is below the 10 kg in the specification, so it is NOT met (not \"partly met\").", /\bnot (been )?met\b|\bfail(ed|s)?\b|\bdid not (meet|reach)\b/i),
      C("You use the numbers in your judgement.", "Use the numbers: 8 kg out of 10 kg, which is 2 kg (20%) short.", /\b(8|10|2)\s?kg\b|\b(20|80)\s?%/i),
      K.cause, K.impact,
      C("Your judgement is critical (it considers safety or risk).", "Be critical: what could happen if users overload it? Consider safety, damage and trust.", /\b(safe\w*|risk|danger\w*|break|collapse|fall|damage|injur\w*|trust)\b/i) ],
    gap: "Evaluating against the specification means comparing the RESULT to the TARGET: exceeded, met or not met. A critical judgement then explains the likely cause and what it means for the users.",
    use: "D.ii: judge every test result against its specification point, with a cause and an impact on your users." },
  d3ex: { c:[ K.change, K.how, K.testLink, K.impact,
      C("Your improvement is one specific change, not a general wish.", "Keep it to ONE specific change (e.g. \"replace the 9 mm board with 12 mm plywood on the shelf supports\").", s => R.change.test(s) && R.measure.test(s) || /\b(replace|from .{1,40} to)\b/i.test(s)) ],
    gap: "Top-band improvements are SPECIFIC (exactly what changes), EVIDENCE-BASED (they come from a failed or partly met test) and EXPLAINED (how you would do it and the effect on the users).",
    use: "D.iii: write one improvement for every failed or partly met test." },
  d4ex: { c:[ K.both,
      C("You use a real example.", "Use one REAL example (a real product, app or service) to support your argument.", s => R.example.test(s) || /\b[A-Z][a-z]+[A-Z]?\w*\b.*\b(app|product|company|brand|game|phone|system)\b/.test(s)),
      C("You talk about influencing behaviour.", "Discuss how design influences behaviour (nudging, habits, choices, addictive design, safer choices).", /\b(behaviou?r|nudg\w*|habit\w*|choice\w*|manipulat\w*|addict\w*|encourag\w*|persuad\w*|influenc\w*)\b/i),
      C("You weigh up the ethics (benefits and harms).", "Weigh the ethics: who benefits, who could be harmed, and whether people still have a free choice.", /\b(ethic\w*|harm\w*|benefit\w*|right|wrong|fair\w*|freedom|consent|responsib\w*)\b/i),
      K.view ],
    gap: "\"To what extent\" questions need BOTH sides, real examples and a justified conclusion that says how far you agree, not just yes or no.",
    use: "D.iv: use the same structure when you explain the impact of your solution and its ethical considerations." }
};

/* ---------------- Grade 10 IT exercises: one at the top of every strand ---------------- */
const X = (id, label, min, c, gap, use) => ({ id, label: "Exercise · " + label, min, c, gap, use });
const IT_EX = {
  /* ---------- Game Development ---------- */
  "10GD": {
    A: [
      X("gda1ex", "A student wrote: \"Kids like games. There are not many good games. I will make a platformer.\" Explain three reasons this does not justify the need, then rewrite it for a specific audience (age, interests, device) with one piece of evidence and its source.", 50,
        [K.reasons3, K.who, K.evidence, K.source, K.rewrite],
        "A NEED for a game is justified by: a specific audience (age, interests, experience, device) + a gap in existing games + evidence with a source + why it matters to them. \"Kids like games\" is an opinion, not a need.",
        "A.i: describe your own audience precisely and prove the gap with sourced evidence."),
      X("gda2ex", "Turn these weak research items into strong ones: (1) \"Games\" (2) \"What do people like?\" (3) \"Controls\". For each, write a specific question, say primary or secondary, the method or source, and why you need it.", 50,
        [K.questions3, K.openQ, K.primSec, K.method, K.why3],
        "Good research items are specific questions with a method. PRIMARY = you collect it (survey your audience, playtest). SECONDARY = already published (reviews, statistics, articles). Every item needs a reason: what design decision will it help you make?",
        "A.ii: write your 8+ research items this way and give each a priority."),
      X("gda3ex", "Describe or analyse? \"Geometry Dash is a game where you jump over spikes.\" Turn this into analysis using gaming terms (mechanic, HUD, collision, level design): one strength, one weakness, the reason for each, and one idea you will use in your own game.", 50,
        [C("You use gaming terminology.", "Use gaming terms: mechanic, HUD, collision, sprite, level design, difficulty curve, feedback.", s => n(/\b(mechanic\w*|hud|collision\w*|sprites?|level design|difficulty|hitbox|score|checkpoint\w*|feedback|controls?|physics)\b/i, s) >= 2),
         C("You identify a strength.", "Identify a STRENGTH of the game.", /\b(strength|good|well|advantage|effective|works|successful)\b/i),
         C("You identify a weakness.", "Identify a WEAKNESS (e.g. steep difficulty, no tutorial, repetitive levels).", /\b(weakness|however|but|problem|frustrat\w*|hard|difficult|limitation|repetitive|drawback)\b/i),
         K.why,
         C("You take an idea for your own game.", "Finish with one idea you will use (or avoid) in your OWN game, and why.", /\b(my (game|own)|I (will|would|could)|use (this|it|the)|in my)\b/i)],
        "DESCRIBING says what happens in a game. ANALYSING judges a feature (strength or weakness), explains WHY using game terms, and turns it into a lesson for your own design.",
        "A.iii: analyse your existing games feature by feature with this strength → reason → lesson pattern."),
      X("gda4ex", "Check this brief: \"I will make a fun game for everyone on the computer.\" Explain what is missing (audience, genre, platform, features, why it is different), then rewrite it as a strong design brief.", 50,
        [C("You explain what is missing.", "List what is missing: a precise audience, the genre, the platform, the key features and what makes it different.", s => some(s, /audience|who|age|everyone/i, /genre|type/i, /platform|device|makecode|scratch|computer/i, /features?|mechanic|levels?/i, /different|unique|gap/i) >= 4),
         K.who,
         C("Your rewrite names a genre and a platform.", "Your rewrite must name the genre and the platform or software (e.g. \"a puzzle platformer made in MakeCode Arcade\").", s => /\b(platformer|puzzle|racing|shooter|adventure|maze|arcade|rpg|quiz|endless runner|sport|strategy|genre)\b/i.test(s) && /\b(makecode|scratch|arcade|browser|tablet|computer|pc|phone|platform)\b/i.test(s)),
         C("Your rewrite lists specific game features.", "List specific features with game terms (sprites, HUD, scoring, levels, collisions).", s => n(/\b(sprites?|hud|score|scoring|levels?|lives|collision\w*|timer|power-?ups?|enemies|tutorial|menu)\b/i, s) >= 3),
         K.rewrite],
        "A design brief turns your research into a decision: what game, for whom, on which platform, with which key features, and why it will be different from existing games.",
        "A.iv: complete every sentence starter in your brief with this level of detail."),
    ],
    B: [
      X("gdb1ex", "Make these success criteria measurable: \"The game is fun\", \"The controls are easy\", \"It looks good\". For each, write a measurable criterion and how you would test it in Criterion D.", 45,
        [C("You rewrote all three criteria.", "Rewrite all THREE: fun, easy controls and looks good.", s => some(s, /fun|enjoy/i, /control/i, /look|visual|colou?r|graphic|art/i) >= 3),
         K.measure2, K.test, K.testers],
        "A success criterion is only useful if it can be TESTED: replace opinion words (fun, easy, good) with numbers, e.g. \"at least 4 of 5 players rate it 4/5 or more for enjoyment\".",
        "B.i: write each of your 10–15 success criteria with a number and a test."),
      X("gdb2ex", "A storyboard description says: \"Level 1. The player jumps.\" List everything that is missing (background, sprites, HUD, controls, goal, obstacles, sounds, what happens next) and rewrite it as a detailed scene description.", 50,
        [C("You list several missing details.", "List more of what is missing: background, sprites, HUD, controls, goal, obstacles, sounds, what happens next.", s => some(s, /background|setting/i, /sprites?|character|player/i, /hud|score|lives|timer/i, /controls?|keys?|arrow|button|tap/i, /goal|aim|objective|win/i, /obstacles?|enem\w*|spikes?|hazards?/i, /sounds?|music|audio/i, /next|after|then|transition|game over/i) >= 5),
         C("Your rewrite describes the controls.", "Say exactly which keys or buttons do what.", /\b(key|arrow|button|space ?bar|a button|b button|tap|click|press)\w*\b/i),
         C("Your rewrite describes the HUD.", "Describe the HUD: score, lives, timer and where they appear.", /\b(hud|score|lives|timer|health)\b/i),
         C("Your rewrite explains what happens next.", "Explain what happens next: reaching the goal, losing a life, moving to Level 2 or Game Over.", /\b(next|then|when|if|reaches|loses?|level 2|game over|win)\b/i),
         K.rewrite],
        "A storyboard scene must be detailed enough that someone else could build it: setting, sprites, HUD, controls, goal, obstacles, sounds and transitions. Depth of detail decides the grade.",
        "B.ii: write each of your 5 scene descriptions with all eight parts."),
      X("gdb3ex", "A student's feedback evidence is: \"My friend said it was good.\" Explain why this is weak, then describe how you would collect strong peer and client feedback (the questions you would ask and how you would record it) and how you would show what you changed because of it.", 50,
        [C("You explain why it is weak.", "Explain why it is weak: one friend, an opinion, no detail, no evidence and nothing to act on.", /\b(friend|bias\w*|opinion|vague|no (detail|evidence|reason)|one person|not (specific|useful))\b/i),
         C("You write specific feedback questions.", "Write at least two specific questions you would ask (ending with ?).", s => qmarks(s) >= 2),
         K.feedbackEv,
         C("You link the feedback to changes.", "Explain how you would show what you CHANGED because of the feedback (a changes table: idea → change → reason).", /\b(chang\w*|improv\w*|table|updated?|because of)\b/i)],
        "Feedback only counts as evidence if it is specific, from real peers or your client, recorded (survey, recording, email) and acted on. The changes table proves you used it.",
        "B.iii: collect peer and client feedback with evidence, and complete the changes table."),
      X("gdb4ex", "The peer test: list everything another student would need from your final storyboard to build Level 1 without asking you (sprites, sizes or positions, controls, scoring, collisions, sounds, transitions). Then explain why each improvement must be shown.", 45,
        [C("You list many kinds of build information.", "List more: sprites, sizes or positions, controls, scoring, collisions, sounds, transitions, colours.", s => some(s, /sprites?/i, /size|position|x|y|pixel/i, /controls?|keys?/i, /scor\w*|points/i, /collision\w*|overlap|hit/i, /sounds?|music/i, /transition|next level|game over/i, /colou?r|background/i) >= 5),
         C("You explain why improvements must be shown.", "Explain why the improvements must be shown: they prove you acted on feedback (B.iii) and the final design is developed, not just redrawn.", /\b(show|prove|evidence|feedback|developed|improv\w*)\b/i),
         K.why],
        "A final storyboard passes the PEER TEST: another student could build the game from it alone. It also shows clearly what changed from the initial storyboards and why.",
        "B.iv: redraw all 5 storyboards with changes marked and complete the improvements and requirements tables."),
    ],
    C: [
      X("gdc1ex", "A plan step says: \"Make the level.\" Explain why another student could not follow it, then rewrite it as 3 precise steps with the scene, the exact actions or blocks, the software and the time.", 45,
        [C("You explain why it cannot be followed.", "Explain why: no scene named, no actions or blocks, no software, no time.", /\b(vague|not (specific|clear)|no (time|detail|blocks?|software)|doesn'?t (say|explain)|which level|how)\b/i),
         C("You wrote at least three steps.", "Write THREE separate numbered steps.", s => points(s) >= 3),
         C("Your steps name blocks or actions.", "Name the exact blocks or actions (e.g. \"on A button pressed\", \"set velocity\", \"place tile map\").", /\b(blocks?|on .{1,20} pressed|set|change|tile ?map|sprite|variable|if|loop|forever|overlap\w*|velocity|gravity|spawn|drag|place)\b/i),
         K.tool, K.time],
        "A production plan step = SCENE + exact ACTION/BLOCKS + SOFTWARE + TIME. A classmate should be able to build the scene from your step without asking.",
        "C.i: write your 12+ plan steps with all four parts."),
      X("gdc2ex", "Name three technical skills you will use to build your game (e.g. variables for score, collision detection, sprite animation). For each, explain how it works in your game, one common mistake and how you will avoid it.", 50,
        [C("You name three technical skills.", "Name THREE specific skills (variables, collisions, animation, tile maps, timers, conditionals, loops).", s => n(/\b(variables?|collision\w*|animation|tile ?maps?|timers?|if|conditionals?|loops?|events?|velocity|gravity|lists?|functions?|spawn\w*|camera)\b/i, s) >= 3),
         C("You explain how each works in your game.", "Explain how each skill works in YOUR game (\"the score variable goes up by 1 when…\").", /\b(when|if|so that|in my game|goes up|increases|changes|makes)\b/i),
         K.safety,
         C("You say how you will avoid each mistake.", "Say how you will avoid or check each mistake (test after each change, reset the variable at the start, check the hitbox).", /\b(avoid|check|test|reset|make sure|debug|by)\b/i)],
        "Technical skill in C.ii means using game-making techniques correctly and explaining them. Knowing the common bugs (score never resets, sprites fall through floors) helps you avoid them.",
        "C.ii: annotate every build screenshot with the skill, the blocks used and the plan step it matches."),
      X("gdc3ex", "A student followed 8 of their 12 plan steps fully. Explain how they should record this honestly (Yes, Partly or No, with evidence), and why matching screenshots to plan steps proves the game was built by following the plan.", 40,
        [C("You use Yes, Partly or No.", "Use the three options: Yes, Partly or No, for each step.", s => /\byes\b/i.test(s) && /\b(partly|partial\w*|no)\b/i.test(s)),
         C("You mention evidence such as screenshots.", "Say what evidence goes with each step (screenshot number, date).", /\b(screenshots?|evidence|photo|proof|number)\b/i),
         C("You explain why honesty matters.", "Explain why it must be honest: C.iii is graded on following the plan, and unexplained differences lose marks.", /\b(honest\w*|truth\w*|integrity|marks?|graded?|prove|show)\b/i),
         K.why],
        "C.iii is about how well you FOLLOWED your plan. Honest Yes/Partly/No judgements matched to screenshot evidence are worth more than claiming everything went perfectly.",
        "C.iii: match every plan step to your screenshots in the table."),
      X("gdc4ex", "Justified or not? (1) \"I changed the jump height because it looked better.\" (2) \"I reduced enemy speed from 5 to 3 because 4 of 5 playtesters failed Level 1 in under 10 seconds.\" Explain which is better justified and why, then improve the weaker one.", 40,
        [C("You pick (2) as better justified.", "Change (2) is better justified: it uses playtest evidence with numbers.", s => /(\(?2\)?|second|enemy|speed)[^\n]{0,120}\b(better|stronger|more justified|evidence)\b/i.test(s) || /\b(better|stronger)\b[^\n]{0,80}(\(?2\)?|second|enemy|speed)/i.test(s)),
         C("You explain the role of evidence.", "Explain WHY: evidence (test results, feedback) is what justifies a change, not opinion.", /\b(evidence|data|test\w*|playtest\w*|numbers?|opinion)\b/i),
         C("You improve the jump-height justification.", "Rewrite change (1) with evidence, e.g. \"I raised the jump from 120 to 150 because 3 of 5 players could not reach the first platform.\"", s => /\bjump\b/i.test(s) && R.measure.test(s)),
         K.rewrite],
        "Every change from storyboard to game must be JUSTIFIED with evidence (playtests, feedback, bugs found) and you should say whether it was an improvement.",
        "C.iv: justify every row of your changes log with evidence."),
    ],
    D: [
      X("gdd1ex", "A test says: \"Play the game to see if it works.\" Explain why this is weak, then rewrite it as a test with: what is tested, the method, the number of testers from your audience, the expected result and how you will record evidence.", 45,
        [C("You explain why it is weak.", "Explain why it is weak: no success criterion, no method, no expected result, no testers, no evidence.", /\b(vague|no (method|expected|evidence|criteri\w*)|not (specific|measur\w*)|what (works|counts)|unclear)\b/i),
         K.testers, K.success, K.data,
         C("You link the test to a success criterion.", "Say which success criterion from B.i the test checks.", /\b(success criteri\w*|criterion|b\.?i|specification|requirement)\b/i)],
        "A test is strong when it states the success criterion it checks, the method, who tests it (real players), the expected result and how evidence is recorded.",
        "D.i: write your tests this way; at least 2 must use your target audience."),
      X("gdd2ex", "Success criterion: \"Players complete Level 1 in under 2 minutes.\" Results: 3 of 6 testers did. Is it met, partly met or not met? Write a critical judgement explaining a likely cause and what it means for players.", 40,
        [C("You give a clear verdict (partly met or not met), not \"met\".", "3 of 6 (50%) is not the target, so the verdict is \"partly met\" or \"not met\", never \"met\". State it and explain your choice.", s => /\b(partly|partially|not)\s+met\b/i.test(s)),
         C("You use the numbers.", "Use the numbers in your judgement: 3 of 6 testers is 50%.", /\b3 (of|out of) 6\b|\b50\s?%|\bhalf\b/i),
         K.cause, K.impact],
        "Evaluation compares the RESULT with the TARGET and gives a verdict (met, partly, not met), then explains the likely cause and the effect on players.",
        "D.ii: judge every success criterion against your test numbers."),
      X("gdd3ex", "\"Make the game better\" and \"add more levels\" do not reach the higher bands. Rewrite one of them as a specific improvement: what changes, how you would build it, which test result shows it is needed, and the impact on players.", 40,
        [K.change, K.how, K.testLink, K.impact],
        "Top-band improvements are SPECIFIC, come from TEST EVIDENCE, explain HOW to build them and say what difference they make to players.",
        "D.iii: write one evidence-based improvement for each weak test result."),
      X("gdd4ex", "Should games for young players include in-app purchases? Argue both sides using one real example, consider age ratings and addictive design, then give your own justified view.", 60,
        [K.both, K.example,
         C("You discuss age ratings.", "Mention age ratings (e.g. PEGI) and why they matter for young players.", /\b(age rating|pegi|esrb|rated|age \d+|under \d+|\d+\+)\b/i),
         C("You discuss addictive design.", "Discuss addictive design: loot boxes, streaks, pressure to keep playing or pay.", /\b(addict\w*|loot ?box\w*|gambl\w*|streaks?|pressure|compuls\w*|manipulat\w*)\b/i),
         K.view],
        "Impact questions need both sides, real examples and ethical thinking (age ratings, privacy, purchases, addictive design) before your own justified view.",
        "D.iv: explain the impact of your own game with the same balance and ethical detail."),
    ]
  },
  /* ---------- Networks and network security ---------- */
  "10IT": {
    A: [
      X("nwa1ex", "A student wrote: \"The school Wi-Fi is bad. Hackers are a problem. I will fix the network.\" Explain three reasons this does not explain the problem in depth, then rewrite it: who is affected, what is happening, why it matters, and one piece of evidence with its source.", 50,
        [K.reasons3, K.who, K.evidence, K.source, K.conseq, K.rewrite],
        "Explaining a problem in depth means: WHAT is happening (slow, unreliable, insecure) + WHO it affects + WHY it matters (data, money, safety) + EVIDENCE with a source + what happens if nothing changes.",
        "A.i: explain your own client's network problem with all five parts."),
      X("nwa2ex", "Rewrite these weak research questions so they are specific and useful: (1) \"Is the network fast?\" (2) \"What is cybersecurity?\" (3) \"What router is good?\" For each, say primary or secondary and how you would find the answer.", 45,
        [K.questions3, K.openQ,
         C("Your questions are specific to a client or network.", "Make each question specific to your client (e.g. \"What download speed do the library's 12 public PCs get at peak time?\").", /\b(client|staff|users?|devices?|pcs?|library|school|office|business|peak|mbps|budget|threats?)\b/i),
         K.primSec, K.method],
        "Useful research questions are specific to your client's network and lead to design decisions (devices, speed, threats, budget). PRIMARY = you measure or ask; SECONDARY = published sources.",
        "A.ii: write your research questions this way."),
      X("nwa3ex", "Prioritise these questions High, Medium or Low and justify each: (1) How many devices connect at peak time? (2) What colour are the network cables? (3) Which security threats has the organisation already experienced? (4) What is the budget?", 45,
        [K.priority,
         C("You rank the cable colour as Low.", "The cable colour does not affect performance or security, so it should be LOW priority.", /(colou?r|\(?2\)?)[^\n]{0,80}\blow\b|\blow\b[^\n]{0,60}(colou?r|\(?2\)?)/i),
         C("You rank devices, threats or budget as High.", "Questions about devices at peak time, past threats and budget shape the whole design: rank them HIGH (or at least Medium).", /(devices?|threats?|budget|\(?[134]\)?)[^\n]{0,80}\bhigh\b|\bhigh\b[^\n]{0,60}(devices?|threats?|budget)/i),
         K.why3],
        "Prioritising means asking: which answers would CHANGE my design the most? Those are High. Answers that change nothing important are Low.",
        "A.iii: justify the priority of every research question."),
      X("nwa4ex", "Use ACCESS FM to improve this brief: \"I will design a secure network for a library.\" Add at least five ACCESS FM areas, each with specific, measurable details (e.g. cost limit, number of devices, security measures).", 50,
        [C("You cover at least five ACCESS FM areas.", "Cover at least FIVE areas: Aesthetics, Cost, Client, Environment, Size, Safety/Security, Function, Materials (hardware/software).", s => accessN(s) >= 5),
         K.measure2,
         C("You name security measures.", "Name real security measures (firewall, WPA3, VLANs, strong passwords, MFA, back-ups).", /\b(firewall|wpa[23]?|vlans?|password|mfa|2fa|encrypt\w*|back-?ups?|antivirus|segment\w*)\b/i),
         K.who],
        "A design brief built with ACCESS FM turns research into clear decisions. Each area needs specific, measurable detail so it can become a specification point in B.i.",
        "A.iv: write your own brief with all relevant ACCESS FM areas."),
    ],
    B: [
      X("nwb1ex", "Make these specification points measurable: \"The network must be fast\", \"It must be secure\", \"It should be cheap\". For each, write a measurable requirement and how you would test it (e.g. in Packet Tracer).", 45,
        [C("You rewrote all three points.", "Rewrite all THREE: fast, secure and cheap.", s => some(s, /fast|speed|mbps/i, /secur\w*|safe|firewall|ping|access/i, /cheap|cost|budget|aed|\$/i) >= 3),
         K.measure2,
         C("Speed is measured in Mbps or time.", "Measure speed in Mbps or seconds (e.g. \"each PC gets at least 20 Mbps\").", /\b(mbps|gbps|seconds?|ms|latency)\b/i),
         K.test],
        "Specification points must be TESTABLE: a number or a yes/no result you can check later (speed test, ping test, login test, total cost).",
        "B.i: write each of your 10–15 specification points with a measurable requirement and a test."),
      X("nwb2ex", "Two designs for the same client: Design 1 uses one flat network; Design 2 uses separate VLANs for staff, students and guests. Compare them for security, cost and ease of management, and explain which labels and annotations a strong network diagram needs.", 50,
        [K.compare,
         C("You compare security.", "Compare SECURITY: in a flat network a guest device can reach staff PCs; VLANs separate them.", /\bsecur\w*/i),
         C("You compare cost and management.", "Compare COST and MANAGEMENT (equipment, configuration time, troubleshooting).", s => /\b(cost|price|cheap|expensive)\b/i.test(s) && /\b(manag\w*|configur\w*|maint\w*|troubleshoot\w*|complex\w*|simple)\b/i.test(s)),
         C("You list the labels a diagram needs.", "List diagram labels: device names, IP addresses or ranges, VLAN names, connection types, security settings.", s => some(s, /\bip\b|address/i, /vlan|subnet/i, /device|router|switch|access point/i, /cable|wireless|link|connection/i, /firewall|wpa|password|secur/i) >= 3),
         K.judge],
        "Different designs must be genuinely different approaches, each labelled and annotated so the client can compare them (devices, IP plan, VLANs, links, security).",
        "B.ii: label and annotate each of your network designs fully."),
      X("nwb3ex", "Your client says: \"I like Design 2.\" Explain why this is not enough feedback, then write three questions you would ask to find out which design principles (e.g. security, simplicity, scalability) they like and why, and how you would record the evidence.", 45,
        [C("You explain why it is not enough.", "Explain why: no reasons, no detail about which principles, nothing to build on.", /\b(no (reason|detail)|why|which part|not enough|vague|doesn'?t (say|explain))\b/i),
         K.questions3,
         C("You mention design principles.", "Ask about design principles such as security, simplicity, scalability, reliability or cost.", s => n(/\b(secur\w*|simplic\w*|simple|scalab\w*|reliab\w*|cost|speed|performance|usab\w*)\b/i, s) >= 2),
         K.feedbackEv],
        "Client feedback is useful only when it says WHICH principles they like and WHY, and is recorded as evidence (survey, recording, email and reply).",
        "B.iii: record the principles your client likes in each design, with reasons and evidence."),
      X("nwb4ex", "The peer test: list everything a technician would need from your final network design to build it without asking you (devices, IP addressing, cable or wireless links, security settings, labels).", 40,
        [C("You list many kinds of build information.", "List more: device models, IP addressing, subnet mask or gateway, cable or wireless links, VLANs, security settings, labels.", s => some(s, /device|router|switch|pc|server|access point/i, /\bip\b|address|subnet|gateway|dhcp/i, /cable|wireless|wi-?fi|link|port/i, /vlan|segment/i, /firewall|password|wpa|secur/i, /label|name/i) >= 4),
         C("You include IP addressing.", "Include the IP addressing plan (ranges, subnet mask, gateway): a technician cannot guess it.", /\b(ip|address\w*|subnet|gateway|dhcp)\b/i),
         C("You make it complete enough that nobody has to ask you.", "Could a technician build it WITHOUT asking you anything? Add whatever they would still need.", s => points(s) >= 5)],
        "A developed network design passes the PEER TEST: a technician could build it from your diagram and tables alone.",
        "B.iv: make sure your final design includes every item in your list."),
    ],
    C: [
      X("nwc1ex", "A plan step says: \"Set up the network.\" Explain why another student could not follow it, then rewrite it as 3 precise SMART steps with the device, the exact configuration, the tool (e.g. Packet Tracer) and the time.", 45,
        [C("You explain why it cannot be followed.", "Explain why: no device, no settings, no tool, no time.", /\b(vague|not (specific|clear)|no (time|detail|device|settings?)|doesn'?t (say|explain)|which|how)\b/i),
         C("You wrote at least three steps.", "Write THREE separate numbered steps.", s => points(s) >= 3),
         C("Your steps name devices and settings.", "Name the device and the exact setting (e.g. \"Router0: set G0/0 to 192.168.1.1/24\").", /\b(router|switch|pc|server|access point|firewall|\d+\.\d+\.\d+\.\d+|vlan|dhcp|ssid|wpa\w*|port|interface)\b/i),
         K.tool, K.time],
        "A SMART plan step names the DEVICE, the exact CONFIGURATION, the TOOL and the TIME, so another student could build the same network.",
        "C.i: write every step of your plan with all four parts."),
      X("nwc2ex", "Name three technical skills a network build needs (e.g. assigning IP addresses, configuring a router or firewall, setting WPA2 or WPA3). For each, describe one common mistake and how you will check it is correct.", 45,
        [C("You name three technical skills.", "Name THREE specific skills (IP addressing, DHCP, VLANs, firewall rules, Wi-Fi security, cabling).", s => n(/\b(ip address\w*|addressing|dhcp|vlans?|firewall|wpa[23]?|ssid|cabl\w*|subnet\w*|router|switch|access control|passwords?|nat|dns)\b/i, s) >= 3),
         K.safety,
         C("You say how you will check each one.", "Say how you will CHECK each one (ping test, show running-config, connect a test device).", /\b(ping|test|check|verify|show|connect|confirm|tracert|traceroute)\b/i),
         K.why],
        "Technical skill in C.ii means configuring devices correctly and proving it. Knowing the common mistakes (wrong gateway, duplicate IPs, open Wi-Fi) helps you avoid them.",
        "C.ii: show these skills with annotated screenshots of your configuration and tests."),
      X("nwc3ex", "A student's plan said \"configure DHCP for 50 devices\" but they set static IP addresses instead. Explain how they should record this in the plan versus product table, and what evidence (screenshots, ping results) proves each step was followed.", 40,
        [C("You record it as Partly or No, not Yes.", "Record it honestly as Partly or No: the product does not match the plan.", /\b(partly|partial\w*|no|did not match|not followed)\b/i),
         C("You say it must be explained.", "Explain the difference and the reason (and record it in C.iv as a change).", /\b(explain|reason|why|because|change)\b/i),
         C("You name the evidence.", "Name the evidence: screenshots of settings, ping results, a device list.", /\b(screenshots?|ping|evidence|results?|config\w*|photo)\b/i)],
        "C.iii is graded on how closely you FOLLOWED your plan. Honest matching of steps to evidence, with differences explained, is what earns marks.",
        "C.iii: compare every plan step with what you actually built."),
      X("nwc4ex", "Design change or plan change? (1) Adding a guest VLAN after a test showed guests could reach staff PCs. (2) Doing the firewall step before the Wi-Fi step. Classify each and explain the evidence needed to justify it.", 40,
        [C("You classify the guest VLAN as a DESIGN change.", "(1) Adding a guest VLAN changes the network itself: it is a DESIGN change.", s => /(vlan|guest|\(?1\)?)[^\n]{0,100}\bdesign\b/i.test(s) || /\bdesign change[^\n]{0,80}(vlan|guest|\(?1\)?)/i.test(s)),
         C("You classify the order change as a PLAN change.", "(2) Doing the firewall before the Wi-Fi only changes the ORDER: it is a PLAN change.", s => /(firewall|order|\(?2\)?)[^\n]{0,100}\bplan\b/i.test(s) || /\bplan change[^\n]{0,80}(firewall|order|\(?2\)?)/i.test(s)),
         C("You explain the evidence needed.", "Say what evidence justifies each: the failed security test, and why the new order was better.", /\b(evidence|test\w*|result|ping|screenshot|showed|proof)\b/i),
         K.why],
        "A DESIGN change alters the solution (devices, VLANs, settings). A PLAN change alters the order, time or method. Each must be justified with evidence.",
        "C.iv: label and justify each change in your changes log."),
    ],
    D: [
      X("nwd1ex", "A test says: \"Check the network works.\" Explain why this is weak, then rewrite it with the specification point it tests, the method (e.g. ping 10 times from a guest laptop), the expected result and how you will record evidence.", 45,
        [C("You explain why it is weak.", "Explain why it is weak: no specification point, no method, no expected result.", /\b(vague|no (method|expected|evidence|specification)|not (specific|measur\w*)|what (works|counts)|unclear)\b/i),
         C("You link it to a specification point.", "Say which specification point from B.i it tests.", /\b(specification|spec|requirement|b\.?i|criteri\w*)\b/i),
         K.test, K.success, K.data],
        "A strong network test = specification point + method (ping, speed test, login attempt) + expected result + evidence recorded (screenshot of results).",
        "D.i: write 6+ tests this way, one per key specification point."),
      X("nwd2ex", "Specification: \"Each public PC gets at least 20 Mbps.\" Results: three PCs scored 25, 18 and 22 Mbps. Is it met, partly met or not met? Write a critical judgement with a likely cause and what it means for users.", 40,
        [C("You give the right verdict: not met (or partly met), because one PC got 18 Mbps.", "The spec says EACH PC must reach 20 Mbps; one scored 18, so it is not met (or partly met). Say which and why.", s => /\b(not|partly|partially)\s+met\b/i.test(s) && /\b18\b/.test(s)),
         K.cause, K.impact,
         C("You suggest what to investigate.", "Suggest what to investigate or test next (distance from the access point, cable fault, too many users).", /\b(investigat\w*|check|re-?test|distance|cable|interference|access point|too many|bandwidth)\b/i)],
        "\"Each\" means every single one must pass. Evaluation compares results to the target, names the failing result, suggests a cause and explains the effect on users.",
        "D.ii: evaluate every test result against its specification point."),
      X("nwd3ex", "\"Make the network more secure\" does not reach the higher bands. Rewrite it as a specific improvement: what changes, how you would configure it, which failed test shows it is needed, and the impact on the client.", 40,
        [K.change, K.how, K.testLink, K.impact,
         C("You name a specific security measure.", "Name a specific measure (e.g. MFA on staff accounts, WPA3, a guest VLAN, a firewall rule).", /\b(mfa|2fa|wpa[23]?|vlans?|firewall|password policy|encrypt\w*|back-?ups?|acl|update\w*)\b/i)],
        "Top-band improvements are SPECIFIC, come from a FAILED test, explain HOW to configure them and state the IMPACT on the client.",
        "D.iii: suggest one improvement for every failed test."),
      X("nwd4ex", "Explain the impact of your improved network on the client: who benefits, how their work or safety changes, one remaining risk, and how you would explain the change to non-technical staff.", 50,
        [K.who, K.impact,
         C("You name a remaining risk.", "Name one remaining risk (e.g. phishing, weak passwords, hardware failure) and how to reduce it.", /\b(risk|threat|phishing|attack|failure|weakness|still|remaining)\b/i),
         C("You explain it simply for non-technical staff.", "Explain how you would tell non-technical staff (a short guide, training, simple language, a poster).", /\b(guide|train\w*|explain|simple|poster|instructions?|non-technical|plain)\b/i),
         K.why],
        "Impact means real effects on real people: who benefits, what changes for them, what risks remain and how users are supported to use it safely.",
        "D.iv: present your improved solution and explain its impact on your client."),
    ]
  },
  /* ---------- Harvest Hub: data systems for food security ---------- */
  "10HH": {
    A: [
      X("hha1ex", "A student wrote: \"Food waste is bad. People are hungry. I will make a database.\" Explain three reasons this does not explain the problem in depth, then rewrite it: who is affected, where and why food is lost, why data would help, and one statistic with its source.", 50,
        [K.reasons3, K.who, K.evidence, K.source,
         C("You explain why data would help.", "Explain why DATA would help (e.g. seeing which crops are wasted, when, and why).", /\b(data|record\w*|track\w*|see|show|database|spreadsheet|information)\b/i),
         K.rewrite],
        "A problem explained in depth names WHO is affected, WHERE and WHY food is lost, why a DATA system would help, and EVIDENCE with a source.",
        "A.i: explain your own client's food data problem with all of these parts."),
      X("hha2ex", "Rewrite these weak research questions: (1) \"Is food wasted?\" (2) \"What is a database?\" (3) \"Do people like apps?\" Make each one specific to a food bank or farm, and say primary or secondary and how you would find the answer.", 45,
        [K.questions3, K.openQ,
         C("Your questions are specific to a food bank or farm.", "Make each question specific to your client (e.g. \"Which crops does the school farm waste most each week, and why?\").", /\b(food bank|farm|crops?|harvest|volunteers?|staff|donations?|week|month|kg)\b/i),
         K.primSec, K.method],
        "Useful research questions are specific to your client and lead to design decisions (what data to record, who enters it, how it is shown).",
        "A.ii: write your research questions this way."),
      X("hha3ex", "Prioritise and justify: (1) What data does the food bank record now, and how? (2) What font should the app use? (3) Which foods are wasted most, and when? (4) Who will enter the data, and how much time do they have?", 45,
        [K.priority,
         C("You rank the font question as Low.", "The font does not change what data the system needs, so it is LOW priority.", /(font|\(?2\)?)[^\n]{0,80}\blow\b|\blow\b[^\n]{0,60}(font|\(?2\)?)/i),
         C("You rank the data questions as High.", "Questions about current data, waste patterns and who enters the data shape the whole system: rank them HIGH.", /(data|wasted|enter|time|\(?[134]\)?)[^\n]{0,80}\bhigh\b|\bhigh\b[^\n]{0,60}(data|waste|enter)/i),
         K.why3],
        "High priority = answers that would change your design most. For a data system: what data exists, what is wasted, and who enters it.",
        "A.iii: justify the priority of every research question."),
      X("hha4ex", "Use ACCESS FM to improve this brief: \"I will make a spreadsheet to track food.\" Add at least five ACCESS FM areas with specific, measurable details (users, data fields, cost, time to enter a record, privacy).", 50,
        [C("You cover at least five ACCESS FM areas.", "Cover at least FIVE ACCESS FM areas with detail.", s => accessN(s) >= 5),
         K.measure2,
         C("You name the data fields.", "Name the data fields the system will record (crop, weight, date, reason for waste).", s => n(/\b(crop|weight|kg|date|reason|quantity|type|location|donor|expiry|fields?|columns?)\b/i, s) >= 3),
         C("You consider privacy.", "Consider privacy: whose data is stored, and who can see it.", /\b(privacy|private|personal data|access|password|permission|secure)\b/i)],
        "An ACCESS FM brief for a data system names the users, the data fields, the time each entry may take, the cost and how data is kept safe.",
        "A.iv: write your own brief with all relevant ACCESS FM areas."),
    ],
    B: [
      X("hhb1ex", "Make these measurable: \"Easy to enter data\", \"Shows useful charts\", \"Keeps data safe\". For each, write a measurable requirement and how you would test it.", 45,
        [C("You rewrote all three.", "Rewrite all THREE: easy data entry, useful charts and safe data.", s => some(s, /enter|entry|input/i, /charts?|graph|dashboard/i, /safe|secur\w*|privacy|password|back-?up/i) >= 3),
         K.measure2, K.test],
        "Every specification point needs a number or a yes/no result you can test, e.g. \"a volunteer can enter one harvest in 30 seconds or less\".",
        "B.i: write your 10–15 specification points this way."),
      X("hhb2ex", "Two dashboard designs for the same data: Design 1 is one long table; Design 2 has a summary chart of waste by week and filters by crop. Compare them for the client's needs, and explain what labels and annotations a strong design needs.", 50,
        [K.compare,
         C("You link the comparison to the client's needs.", "Link the comparison to what the client needs to DO (spot waste quickly, make decisions, enter data fast).", /\b(client|staff|volunteers?|need\w*|decid\w*|quickly|spot|find)\b/i),
         C("You list the labels a design needs.", "List labels and annotations: field names, data types, chart titles and axes, colours and their meaning, filters.", s => some(s, /field|column/i, /data type|number|date|text/i, /title|axis|axes|legend/i, /colou?r/i, /filter|button|menu/i) >= 3),
         K.judge],
        "Each design must be a genuinely different approach, labelled and annotated so the client can compare how well it meets their needs.",
        "B.ii: label and annotate each of your designs fully."),
      X("hhb3ex", "Your client says: \"Both designs are fine.\" Explain why this is not useful feedback, then write three questions you would ask to find out which design principles (clarity, speed, accessibility) they like and why, and how you would record the evidence.", 45,
        [C("You explain why it is not useful.", "Explain why: no choice, no reasons, nothing to develop.", /\b(no (reason|choice|detail)|why|which|not (useful|enough)|vague|doesn'?t (say|explain))\b/i),
         K.questions3,
         C("You mention design principles.", "Ask about principles such as clarity, speed, accessibility, simplicity or colour.", s => n(/\b(clarity|clear|speed|fast|accessib\w*|simplic\w*|simple|colou?r|layout|readab\w*)\b/i, s) >= 2),
         K.feedbackEv],
        "Useful client feedback names the principles they like in each design and why, and is recorded as evidence.",
        "B.iii: record what your client likes in each design, with reasons and evidence."),
      X("hhb4ex", "The peer test: list everything another student would need from your final design to build it without asking you (sheets or tables, field names and data types, validation rules, formulas, charts, colours).", 40,
        [C("You list many kinds of build information.", "List more: sheets or tables, field names, data types, validation rules, formulas, charts, colours.", s => some(s, /sheets?|tables?|tabs?/i, /field|column/i, /data type|number|date|text/i, /validation|drop-?down/i, /formula|sumif|countif|average|sum/i, /charts?|graph/i, /colou?r|format/i) >= 4),
         C("You include formulas or validation.", "Include the exact formulas or validation rules: a builder cannot guess them.", /\b(formula|sumif|countif|average|sum|validation|drop-?down|rule)\b/i),
         C("You make it complete enough that nobody has to ask you.", "Could someone build it WITHOUT asking you anything? Add whatever they would still need.", s => points(s) >= 5)],
        "A developed design passes the PEER TEST: someone else could build the data system from it alone.",
        "B.iv: make sure your final design includes every item in your list."),
    ],
    C: [
      X("hhc1ex", "A plan step says: \"Make the spreadsheet.\" Explain why another student could not follow it, then rewrite it as 3 precise SMART steps with the sheet, the exact fields or formulas, the software and the time.", 45,
        [C("You explain why it cannot be followed.", "Explain why: no sheet, no fields, no formulas, no time.", /\b(vague|not (specific|clear)|no (time|detail|fields?|formulas?)|doesn'?t (say|explain)|which|how)\b/i),
         C("You wrote at least three steps.", "Write THREE separate numbered steps.", s => points(s) >= 3),
         C("Your steps name fields or formulas.", "Name the exact fields, formulas or settings (e.g. \"in column D enter =SUMIF(B:B,'Tomato',C:C)\").", /\b(column|field|row|cell|formula|sumif|countif|sum|validation|drop-?down|chart|=)\b/i),
         K.tool, K.time],
        "A SMART plan step names the SHEET, the exact FIELDS/FORMULAS, the SOFTWARE and the TIME.",
        "C.i: write every step of your plan with all four parts."),
      X("hhc2ex", "Name three technical skills a data system needs (e.g. data validation, formulas such as SUMIF, charts, conditional formatting). For each, describe a common mistake and how you will check it.", 45,
        [C("You name three technical skills.", "Name THREE specific skills (validation, formulas, charts, conditional formatting, sorting/filtering, forms).", s => n(/\b(validation|formulas?|sumif|countif|vlookup|xlookup|charts?|conditional formatting|filter\w*|sort\w*|pivot|forms?|drop-?downs?|protect\w*)\b/i, s) >= 3),
         K.safety,
         C("You say how you will check each one.", "Say how you will CHECK each one (test with sample data, compare a total by hand, try an invalid entry).", /\b(test|check|sample data|by hand|compare|invalid|try|verify)\b/i)],
        "Technical skill in C.ii means building data features correctly and proving them with test data. Typical mistakes: wrong ranges, absolute vs relative references, charts with missing data.",
        "C.ii: show each skill with annotated screenshots."),
      X("hhc3ex", "A student planned a drop-down list for crop names but typed the names freely instead. Explain how to record this honestly in the plan versus product table, and which evidence proves the other steps were followed.", 40,
        [C("You record it as Partly or No.", "Record it as Partly or No: the product does not match the plan.", /\b(partly|partial\w*|no|did not match|not followed)\b/i),
         C("You explain the effect of the difference.", "Explain the effect: free typing allows spelling mistakes, so totals by crop can be wrong.", /\b(spelling|typos?|mistakes?|errors?|inconsistent|wrong totals?|different names)\b/i),
         C("You name the evidence.", "Name the evidence: screenshots of the sheet, the validation settings and test entries.", /\b(screenshots?|evidence|settings|photo|proof)\b/i)],
        "C.iii is graded on following your plan. Honest judgements with evidence, and explaining the effect of any difference, earn the marks.",
        "C.iii: compare every plan step with what you built."),
      X("hhc4ex", "Design change or plan change? (1) Adding a \"reason for waste\" column after staff said they needed it. (2) Building the chart before the input form. Classify each and explain the evidence needed to justify it.", 40,
        [C("You classify the new column as a DESIGN change.", "(1) A new column changes the system itself: it is a DESIGN change.", s => /(column|reason for waste|\(?1\)?)[^\n]{0,100}\bdesign\b/i.test(s) || /\bdesign change[^\n]{0,80}(column|\(?1\)?)/i.test(s)),
         C("You classify the order change as a PLAN change.", "(2) Building the chart first only changes the ORDER: it is a PLAN change.", s => /(chart|order|\(?2\)?)[^\n]{0,100}\bplan\b/i.test(s) || /\bplan change[^\n]{0,80}(chart|order|\(?2\)?)/i.test(s)),
         C("You explain the evidence needed.", "Say what evidence justifies each: the staff feedback (recorded), and why the new order helped.", /\b(evidence|feedback|staff said|record\w*|email|survey|screenshot|test\w*)\b/i),
         K.why],
        "A DESIGN change alters the solution (fields, features, layout). A PLAN change alters order, time or method. Both need evidence.",
        "C.iv: label and justify each change in your changes log."),
    ],
    D: [
      X("hhd1ex", "A test says: \"See if the spreadsheet works.\" Rewrite it with the specification point it tests, the method (e.g. time 5 staff entering a record), the expected result and how you will record evidence.", 45,
        [C("You link it to a specification point.", "Say which specification point from B.i it tests.", /\b(specification|spec|requirement|b\.?i|criteri\w*)\b/i),
         K.test, K.testers, K.success, K.data],
        "A strong test = specification point + method + testers + expected result + evidence recorded.",
        "D.i: write 6+ tests this way."),
      X("hhd2ex", "Specification: \"A staff member records one harvest in 30 seconds or less.\" Results: 22, 41, 28, 35 and 25 seconds. Is it met, partly met or not met? Write a critical judgement with a likely cause and what it means for users.", 40,
        [C("You give a reasoned verdict (partly met or not met).", "3 of 5 were under 30 s, but 41 s and 35 s were not, so it is partly met (or not met). State it and say why.", s => /\b(partly|partially|not)\s+met\b/i.test(s)),
         C("You use the results in your judgement.", "Use the numbers: 3 of 5 met the target; 41 s and 35 s did not.", /\b(3 (of|out of) 5|41|35|60\s?%|two (staff|people|testers))\b/i),
         K.cause, K.impact],
        "Evaluation compares every result with the target, gives a verdict, explains a likely cause and the effect on the people using the system.",
        "D.ii: evaluate every test result against its specification point."),
      X("hhd3ex", "\"Make it easier to use\" does not reach the higher bands. Rewrite it as a specific improvement: what changes, how you would build it, which test result shows it is needed, and the impact on users.", 40,
        [K.change, K.how, K.testLink, K.impact],
        "Top-band improvements are SPECIFIC, based on a TEST RESULT, explain HOW and state the IMPACT on users.",
        "D.iii: suggest one improvement for every failed or partly met test."),
      X("hhd4ex", "Explain the impact of your data system: who benefits and how, how the data could reduce food waste, one ethical or privacy risk, and how you would reduce it.", 50,
        [K.who, K.impact,
         C("You explain how data reduces waste.", "Explain HOW the data reduces waste (spotting patterns, planning harvests, redirecting surplus).", /\b(pattern|trend|plan\w*|predict\w*|redirect\w*|surplus|decid\w*|reduce\w*)\b/i),
         C("You name an ethical or privacy risk.", "Name an ethical or privacy risk (personal data of donors or families, who can see it, data loss).", /\b(privacy|personal|ethic\w*|risk|consent|access|data loss|leak\w*|misuse)\b/i),
         C("You say how to reduce the risk.", "Say how you would reduce the risk (passwords, limited access, anonymised data, back-ups).", /\b(password|limit\w*|restrict\w*|anonym\w*|back-?ups?|permission|protect\w*|only)\b/i)],
        "Impact covers benefits to real people AND risks. A data system must also protect the people whose data it stores.",
        "D.iv: present your improved solution and explain its impact on your client."),
    ]
  }
};
/* G10 Design B.ii had no exercise: add one so every Design strand from A to D has a checked exercise */
IT_EX["10RD"] = { B: [null,
  X("b2cex", "Three concepts for a resilient school bag: Concept 1 is a blue bag with two pockets; Concept 2 is the same bag in green with three pockets; Concept 3 is a modular bag whose panels clip on and off and can be repaired. Which concepts are GENUINELY different approaches, and which is the same idea in a new colour? Explain, then describe one more genuinely different concept, including one advantage and one limitation.", 70,
    [C("You spot that Concepts 1 and 2 are the same idea.", "Point out that Concepts 1 and 2 are the SAME idea (same bag, new colour and one more pocket): that is not a range of ideas.", s => /(1|one|first)[^\n]{0,60}\b(2|two|second)\b|\bsame\b[^\n]{0,80}\b(colou?r|bag|idea)\b|\b(colou?r|pocket)\b[^\n]{0,60}\b(only|just|same)\b/i.test(s)),
     C("You recognise Concept 3 as genuinely different.", "Explain why Concept 3 is genuinely different: modular, repairable panels change HOW it works, not just how it looks.", /\b(3|three|third|modular|clip|repair\w*)\b/i),
     C("You describe a new, genuinely different concept.", "Describe ONE more concept that works in a different way (e.g. a bag-and-app system, a convertible backpack-tray, a rental and repair service).", s => /\b(new|another|fourth|my (idea|concept)|concept 4|instead)\b/i.test(s) && wc(s) >= 40),
     C("You give an advantage and a limitation.", "Give one ADVANTAGE and one LIMITATION of your new concept.", s => /\b(advantage|benefit|strength)\b/i.test(s) && /\b(limitation|disadvantage|drawback|weakness|however)\b/i.test(s)),
     C("You link it to resilience or adaptability.", "Link your concept to resilience or adaptability: how does it survive damage or change with the user's needs?", /\b(resilien\w*|adapt\w*|repair\w*|modul\w*|upgrad\w*|last\w*|durab\w*)\b/i)],
    "A RANGE of design ideas means genuinely different approaches (different form, function, technology or system), not the same product in new colours. Each concept should show how it is resilient or adaptive, with an advantage and a limitation.",
    "B.ii: check that Concepts 1, 2 and 3 are genuinely different approaches before you draw and annotate them."),
  null, null] };
Object.keys(IT_EX).forEach(u => Object.values(IT_EX[u]).forEach(list => list.forEach(x => { if (x) RULES[x.id] = { c:x.c, gap:x.gap, use:x.use }; })));

/* ---------------- add the exercises to the top of their strands ---------------- */
if (typeof COURSE !== "undefined" && COURSE.buildTasks){
  const base0 = COURSE.buildTasks, cache = new Map();
  COURSE.buildTasks = function(c, gd){
    const base = base0(c, gd); const key = Object.keys(IT_EX).find(k => COURSE.grades[k] === gd);
    if (!key || !IT_EX[key][c] || !Array.isArray(base)) return base;
    const ck = key + c, hit = cache.get(ck); if (hit && hit[0] === base) return hit[1];
    const out = base.map((fs, si) => { const x = IT_EX[key][c][si]; if (!x || !Array.isArray(fs) || fs.some(f => f && f.id === x.id)) return fs;
      return [{ t:"text", id:x.id, label:x.label, min:x.min, keep:true }].concat(fs); });
    cache.set(ck, [base, out]); return out;
  };
}

/* ---------------- generic checks for every exercise ---------------- */
function generic(f, s, v, isTable){
  const out = [], min = f.min || 0, w = wc(s);
  if (!isTable && min) out.push({ ok: w >= min, okT: `Depth: ${w} words, enough to show your thinking.`, fixT: `You have ${w} of about ${min} words. Add a reason, an example or evidence for each point.` });
  if (!isTable){ const pr = litProblem(s); out.push({ ok: !pr, okT: "Written in real words and full sentences.", fixT: "Fix your writing first: " + (pr || "use real words and full sentences") + "." }); }
  /* copying the question back is not an answer */
  const qw = new Set(String(f.label || "").toLowerCase().match(/[a-z']{4,}/g) || []), aw = s.toLowerCase().match(/[a-z']{4,}/g) || [];
  if (aw.length >= 12){ const same = aw.filter(x => qw.has(x)).length / aw.length; if (same > 0.7) out.push({ ok:false, fixT: "Most of your answer repeats the words of the question. Use your own words and add your own thinking." }); }
  return out;
}

function check(f, v){
  const rule = RULES[f.id], isTable = Array.isArray(v), s = flat(v).trim();
  const res = [];
  generic(f, s, v, isTable).forEach(g => res.push(g));
  const list = rule ? rule.c : [K.why, K.example, K.judge];
  list.forEach(k => { let ok = false; try { ok = !!k.t(s, v); } catch(e){} res.push({ ok, okT: k.ok, fixT: k.fix }); });
  const met = res.filter(r => r.ok).length, total = res.length, pct = total ? met / total : 0;
  return { met, total, pct, good: res.filter(r => r.ok).map(r => r.okT), fix: res.filter(r => !r.ok).map(r => r.fixT), gap: rule && rule.gap, use: rule && rule.use };
}

/* ---------------- the button and the feedback panel ---------------- */
const ESC = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", "\"":"&quot;", "'":"&#39;" })[c]);
function css(){
  if (document.getElementById("excCSS")) return;
  const st = document.createElement("style"); st.id = "excCSS";
  st.textContent = `.exc{margin-top:8px;display:flex;flex-direction:column;gap:8px}
.exc .excBar{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.exc .excNote{font-size:12.5px;color:var(--muted)}
.excRes{border:1px solid var(--line);border-left:6px solid var(--warn);border-radius:10px;padding:12px 14px;background:var(--paper);color:var(--ink);display:flex;flex-direction:column;gap:10px}
.excRes.lv3{border-left-color:var(--ok)} .excRes.lv1{border-left-color:var(--bad)}
.excRes h4{margin:0;font-size:15px} .excRes h5{margin:0 0 4px;font-size:13.5px}
.excRes ul{margin:0;padding-left:20px;font-size:13.5px} .excRes li{margin:2px 0} .excRes p{margin:0;font-size:13.5px}
.excMeter{height:8px;border-radius:999px;background:var(--soft);overflow:hidden;max-width:320px} .excMeter i{display:block;height:100%;background:var(--warn)}
.excRes.lv3 .excMeter i{background:var(--ok)} .excRes.lv1 .excMeter i{background:var(--bad)}
.excGood li::marker{content:"✓  ";color:var(--ok)} .excFix li::marker{content:"→  ";color:var(--bad)}
.excTip{background:var(--soft);border-radius:8px;padding:8px 10px}
.excRes small{color:var(--muted)}`;
  document.head.appendChild(st);
}
function attach(el, f, ctx){
  try {
    if (!el || !f || !ctx || !/^10/.test(String(ctx.g || ""))) return;   // Grade 10 Design and IT only
    if (el.querySelector(".exc")) return;
    css();
    const p = ctx.p;
    const box = document.createElement("div"); box.className = "exc";
    box.innerHTML = `<div class="excBar"><button type="button" class="btn sm" data-exc>✔ Check my answer</button><span class="excNote">See what meets the question and how to improve it before your task. Practice only: it is never graded.</span></div><div class="excOut" aria-live="polite"></div>`;
    el.appendChild(box);
    const out = box.querySelector(".excOut"), btn = box.querySelector("[data-exc]");
    btn.onclick = () => {
      let v = p && p.fields ? p.fields[f.id] : "";
      if (!Array.isArray(v)){ const ta = el.querySelector("textarea"); if (ta && typeof ta.value === "string") v = ta.value; }
      const s = flat(v).trim();
      if (wc(s) < 3){ out.innerHTML = `<div class="notice warn">Write your answer in the box first, then press <b>Check my answer</b>.</div>`; return; }
      const r = check(f, v), lv = r.pct >= 0.85 ? 3 : r.pct >= 0.55 ? 2 : 1;
      const head = lv === 3 ? "🟢 Ready for your task: this answer meets the question" : lv === 2 ? "🟡 Nearly there: fix the points below" : "🔴 Keep working: important parts are missing";
      const st = (p.exc = p.exc || {})[f.id] = Object.assign({ n:0, best:0 }, (p.exc || {})[f.id] || {}); st.n++; st.best = Math.max(st.best, Math.round(r.pct * 100)); st.t = Date.now();
      try { if (typeof save === "function") save(); } catch(e){}
      out.innerHTML = `<div class="excRes lv${lv}" data-read>
        <div><h4>${head}</h4><div style="display:flex;gap:10px;align-items:center;margin-top:6px"><div class="excMeter" style="flex:1"><i style="width:${Math.round(r.pct * 100)}%"></i></div><small>${r.met} of ${r.total} key points met</small></div></div>
        ${r.good.length ? `<div><h5>✅ What meets the question</h5><ul class="excGood">${r.good.map(t => `<li>${ESC(t)}</li>`).join("")}</ul></div>` : ""}
        ${r.fix.length ? `<div><h5>🔧 What to fix or add</h5><ul class="excFix">${r.fix.map(t => `<li>${ESC(t)}</li>`).join("")}</ul></div>` : `<div><h5>🌟 Nothing missing</h5><p>Every key point is there. To push further, add one more piece of evidence or a sharper judgement.</p></div>`}
        ${r.gap && lv < 3 ? `<div class="excTip"><h5>💡 The key idea (fill the gap)</h5><p>${ESC(r.gap)}</p></div>` : ""}
        ${r.use ? `<div class="excTip"><h5>➡️ Use this in your task</h5><p>${ESC(r.use)}</p></div>` : ""}
        <small>Checked ${st.n} time${st.n === 1 ? "" : "s"}${st.n > 1 ? ` · best so far ${st.best}%` : ""}. Edit your answer, then press Check again. This check looks for the key features of a strong answer; your teacher's judgement always comes first.</small></div>`;
      btn.textContent = "↻ Check again";
      try { if (typeof addListenButtons === "function") addListenButtons(out); } catch(e){}
      try { out.scrollIntoView({ block:"nearest", behavior:"smooth" }); } catch(e){}
    };
  } catch(e){}
}

window.EXC = { attach, check, rules: RULES, itExercises: IT_EX };
})();
