#!/usr/bin/env python3
"""Build the Czech version (cs/index.html) from the English index.html.

Run after every change to index.html:  python3 build_cs.py
Each pair is an exact HTML fragment. The script fails loudly if a fragment
is missing, so the two language versions never drift apart silently.
"""
import re
from pathlib import Path

ROOT = Path(__file__).parent
en = (ROOT / "index.html").read_text()

LINK = '<a href="cs/">CS</a>'
assert en.count('<span class="lang"><b>EN</b> / ' + LINK + '</span>') == 2, "language switch not found in EN"

PAIRS = [
    # head
    ('<html lang="en">', '<html lang="cs">'),
    ('<meta name="description" content="Channel Lab builds and certifies AI medical devices that read early signals of chronic disease in the eye, the brain, the genome and medication.">',
     '<meta name="description" content="Channel Lab vyvíjí a certifikuje zdravotnické prostředky s AI, které čtou první signály chronických nemocí v oku, mozku, genomu a lécích.">'),
    ('<title>Channel Lab: certified AI for early detection</title>', '<title>Channel Lab: certifikovaná AI pro včasné odhalení nemocí</title>'),
    ('<meta property="og:description" content="Four companies building certified AI medical devices that read early signals of chronic disease.">',
     '<meta property="og:description" content="Čtyři firmy, které vyvíjejí certifikované zdravotnické prostředky s AI pro včasné odhalení chronických nemocí.">'),
    ('<a class="skip-link" href="#vision">Skip to content</a>', '<a class="skip-link" href="#vision">Přeskočit na obsah</a>'),
    # language switch
    ('<span class="lang"><b>EN</b> / ' + LINK + '</span>', '<span class="lang"><a href="../">EN</a> / <b>CS</b></span>'),
    # nav
    ('<li><a href="#ventures">Ventures</a></li>', '<li><a href="#ventures">Firmy</a></li>'),
    ('<li><a href="#evidence">Science</a></li>', '<li><a href="#evidence">Věda</a></li>'),
    ('<li><a href="#vision">Vision</a></li>', '<li><a href="#vision">Vize</a></li>'),
    ('<li><a href="#team">Team</a></li>', '<li><a href="#team">Tým</a></li>'),
    ('<li><a href="#press">Press</a></li>', '<li><a href="#press">Média</a></li>'),
    ('<a class="btn" href="#contact">Contact</a>', '<a class="btn" href="#contact">Kontakt</a>'),
    ('<nav><a href="#ventures">Ventures</a><a href="#evidence">Science</a><a href="#vision">Vision</a><a href="#team">Team</a><a href="#press">Press</a><a href="#contact">Contact</a></nav>',
     '<nav><a href="#ventures">Firmy</a><a href="#evidence">Věda</a><a href="#vision">Vize</a><a href="#team">Tým</a><a href="#press">Média</a><a href="#contact">Kontakt</a></nav>'),
    # hero intro
    ('<h1>Catch chronic disease early enough to change its course.</h1>', '<h1>Chronická nemoc zachycená včas má jiný průběh.</h1>'),
    ('Channel Lab builds and certifies AI medical devices that read early signals in the eye, the brain, the medicine cabinet and the genome. Four companies, one patient.',
     'Channel Lab vyvíjí a certifikuje zdravotnické prostředky s umělou inteligencí, které čtou první signály v oku, mozku, domácí lékárničce a genomu. Čtyři firmy, jeden pacient.'),
    ('See the ventures <svg', 'Poznat naše firmy <svg'),
    ('<a class="link" href="#contact">Partner with us</a>', '<a class="link" href="#contact">Spolupracovat s námi</a>'),
    ('<span class="hint"><i></i>Scroll to look closer</span>', '<span class="hint"><i></i>Posuňte a podívejte se blíž</span>'),
    # hero layers
    ('<b>Retina</b>', '<b>Sítnice</b>'),
    ('<h2>The eye shows what the body hides.</h2>', '<h2>Oko ukáže, co tělo skrývá.</h2>'),
    ('<p>The retina is the only place where we can see blood vessels and nerve tissue without a single incision. Aireen reads one photo of it on its own and flags diabetic retinopathy and signs of macular degeneration.</p>',
     '<p>Sítnice je jediné místo, kde vidíme cévy a nervovou tkáň bez jediného řezu. Aireen sám vyhodnotí jednu její fotografii a upozorní na diabetickou retinopatii a známky makulární degenerace.</p>'),
    ('<i></i>92% sensitivity in a multicenter study of 1,274 patients<a href="#evidence">The study</a>', '<i></i>Senzitivita 92 % v multicentrické studii na 1 274 pacientech<a href="#evidence">Studie</a>'),
    ('<b>Brain</b>', '<b>Mozek</b>'),
    ('<h2>The brain changes years before memory does.</h2>', '<h2>Mozek se mění roky před tím, než začne selhávat paměť.</h2>'),
    ("<p>In a 20-year study, the first signs of Alzheimer's showed up 18 years before diagnosis. Neurona uses voice, brain imaging and cognitive tests to find the disease earlier and follow it over time.</p>",
     '<p>Ve dvacetileté studii se první známky Alzheimerovy nemoci objevily 18 let před diagnózou. Neurona využívá hlas, zobrazení mozku a kognitivní testy, aby nemoc zachytila dřív a sledovala její vývoj.</p>'),
    ('<i></i>Algorithms clinically validated, piloted at FN Motol<a', '<i></i>Klinicky ověřené algoritmy, pilot ve FN Motol<a'),
    ('<b>Medication</b>', '<b>Léky</b>'),
    ('<h2>Every pill in the house, checked against the others.</h2>', '<h2>Každý lék v domácnosti porovnaný se všemi ostatními.</h2>'),
    ("<p>Molecula scans a family's medications and points out potential interactions and duplicates, so they can be raised with a doctor or pharmacist in time. The interaction data comes from pharmacologist Josef Suchopár.</p>",
     '<p>Molecula načte léky celé rodiny a upozorní na možné interakce a duplicity, aby je šlo včas probrat s lékařem nebo lékárníkem. Data o interakcích pocházejí od farmakologa Josefa Suchopára.</p>'),
    ('<i></i>30,000+ people use it in Czechia<a', '<i></i>V Česku ji používá přes 30 000 lidí<a'),
    ('<b>Genome</b>', '<b>Genom</b>'),
    ('<h2>A genome read for what it means.</h2>', '<h2>Genom přečtený tak, aby dával smysl.</h2>'),
    ('<p>Genome X pairs whole-genome sequencing with AI to explain variants that standard tests leave open, and to predict how a gene therapy will work for a specific patient.</p>',
     '<p>Genome X spojuje celogenomové sekvenování s umělou inteligencí. Vysvětlí varianty, které běžné testy nechají otevřené, a předpoví, jak bude genová terapie fungovat u konkrétního pacienta.</p>'),
    ('<i></i>Lab opening in 2026<a', '<i></i>Laboratoř otevíráme v roce 2026<a'),
    ('alt="Photo of a healthy retina"', 'alt="Fotografie zdravé sítnice"'),
    ('alt="Illustration of a human brain"', 'alt="Ilustrace lidského mozku"'),
    ('alt="Pills and capsules in an open hand"', 'alt="Tablety a kapsle v dlani"'),
    ('<small>Retina</small>', '<small>Sítnice</small>'),
    ('<small>Brain</small>', '<small>Mozek</small>'),
    ('<small>Medication</small>', '<small>Léky</small>'),
    ('<small>Genome</small>', '<small>Genom</small>'),
    ('>Skip the story ↓</a>', '>Přeskočit příběh ↓</a>'),
    ('<button data-go="1">Retina</button><button data-go="2">Brain</button><button data-go="3">Medication</button><button data-go="4">Genome</button>',
     '<button data-go="1">Sítnice</button><button data-go="2">Mozek</button><button data-go="3">Léky</button><button data-go="4">Genom</button>'),
    # logos
    ('<p>Developed and validated with</p>', '<p>Vyvíjíme a ověřujeme s</p>'),
    # why
    ('alt="Older woman outdoors, smiling"', 'alt="Usměvavá starší žena venku"'),
    ('<span class="label rv">Why we exist</span>', '<span class="label rv">Proč to děláme</span>'),
    ('>Most chronic disease is visible years before anyone looks.</h2>', '>Většina chronických nemocí je vidět roky předtím, než se na ně někdo podívá.</h2>'),
    ("A diagnosis is usually the first time a disease gets noticed, not the first time it shows up. The traces are there much earlier, in a retinal scan, a voice recording, a genetic variant or a drug combination. Healthcare still waits for symptoms. We build tools that don't.",
     'Diagnóza je obvykle chvíle, kdy si nemoci někdo všimne, ne chvíle, kdy začala. Stopy jsou vidět mnohem dřív: na snímku sítnice, v nahrávce hlasu, v genetické variantě nebo v kombinaci léků. Zdravotnictví pořád čeká na příznaky. My stavíme nástroje, které čekat nemusí.'),
    ('<b data-decode>18 yrs</b><p>The average Czech lives about 80 years, but only 62 of them in good health.', '<b data-decode>18 let</b><p>Průměrný Čech se dožije zhruba 80 let, ale ve zdraví jich prožije jen 62.'),
    ('>Czech Statistical Office, 2023</a>', '>Český statistický úřad, 2023</a>'),
    ('<b data-decode>4.7 yrs</b><p>The average wait for a rare disease diagnosis in Europe. Children wait even longer.', '<b data-decode>4,7 roku</b><p>Tak dlouho v Evropě v průměru trvá, než člověk se vzácným onemocněním dostane správnou diagnózu. Děti čekají ještě déle.'),
    ('<b data-decode>1.1M</b><p>People under 75 who died in the EU in 2022 of causes that prevention or timely treatment could have avoided.', '<b data-decode>1,1 mil.</b><p>Lidí do 75 let zemřelo v EU v roce 2022 na příčiny, kterým šlo předejít prevencí nebo včasnou léčbou.'),
    ('<span>Source: <a', '<span>Zdroj: <a'),
    ('<small>Source: <a', '<small>Zdroj: <a'),
    # ventures
    ('>Four companies, each with its own team.</h2>', '>Čtyři firmy, každá s vlastním týmem.</h2>'),
    ('They share one clinical network, one data platform and one regulatory team, so each of them gets to certification faster.',
     'Sdílejí jednu klinickou síť, jednu datovou platformu a jeden regulatorní tým, takže se každá z nich dostane k certifikaci rychleji.'),
    # ventures v2 (live cards in a horizontal track)
    ('<span class="label">Ventures</span>', '<span class="label">Firmy</span>'),
    ('aria-label="Aireen, Retina"', 'aria-label="Aireen, sítnice"'),
    ('aria-label="Neurona, Brain"', 'aria-label="Neurona, mozek"'),
    ('aria-label="Molecula, Medication"', 'aria-label="Molecula, léky"'),
    ('aria-label="Genome X, Genome"', 'aria-label="Genome X, genom"'),
    ('<span class="layer">Retina</span>', '<span class="layer">Sítnice</span>'),
    ('<span class="layer">Brain</span>', '<span class="layer">Mozek</span>'),
    ('<span class="layer">Medication</span>', '<span class="layer">Léky</span>'),
    ('<span class="layer">Genome</span>', '<span class="layer">Genom</span>'),
    ('alt="Patient during an eye examination"', 'alt="Pacient při vyšetření očí"'),
    ('alt="Doctor showing a brain scan to a patient on a tablet"', 'alt="Lékařka ukazuje pacientovi snímek mozku na tabletu"'),
    ('alt="Hand taking a pill from a weekly pill organizer"', 'alt="Ruka bere lék z týdenního dávkovače"'),
    ('alt="Scientist holding test tubes in a laboratory"', 'alt="Vědkyně se zkumavkami v laboratoři"'),
    ('<p>Autonomous AI screening of the retina for diabetic retinopathy and signs of macular degeneration, reimbursed in Czechia.</p>',
     '<p>Samostatný screening sítnice s AI na diabetickou retinopatii a známky makulární degenerace, hrazený pojišťovnami v Česku.</p>'),
    ('<b data-vxnum>5,000+</b><small>patients whose sight it has helped protect</small>', '<b data-vxnum>5 000+</b><small>pacientů, kterým pomohl ochránit zrak</small>'),
    ('<p>Voice, brain imaging and cognitive tests that find Alzheimer\'s and Parkinson\'s earlier and follow them over time.</p>',
     '<p>Hlas, zobrazení mozku a kognitivní testy, které zachytí Alzheimerovu a Parkinsonovu nemoc dřív a sledují jejich vývoj.</p>'),
    ('<b data-vxnum>3 apps</b><small>VOX, PET and ARIA safety monitoring</small>', '<b data-vxnum>3 aplikace</b><small>VOX, PET a bezpečnostní monitoring ARIA</small>'),
    ('<i></i>Clinically validated</span>', '<i></i>Klinicky ověřeno</span>'),
    ('<p>A free app for families that points out potential drug interactions and duplicates, so they can be raised with a doctor or pharmacist.</p>',
     '<p>Bezplatná aplikace pro rodiny, která upozorní na možné interakce a duplicity léků, aby je šlo probrat s lékařem nebo lékárníkem.</p>'),
    ('<b data-vxnum>30,000+</b><small>people use the app in Czechia</small>', '<b data-vxnum>30 000+</b><small>lidí v Česku aplikaci používá</small>'),
    ('<i></i>Live, free</span>', '<i></i>V provozu, zdarma</span>'),
    ('<p>Whole-genome sequencing paired with AI, for faster rare disease diagnosis and gene therapy that fits the patient.</p>',
     '<p>Celogenomové sekvenování spojené s AI pro rychlejší diagnostiku vzácných onemocnění a genovou terapii na míru pacientovi.</p>'),
    ('<small>when the whole-genome lab opens</small>', '<small>otevíráme celogenomovou laboratoř</small>'),
    ('<i></i>ISO 15189 in progress</span>', '<i></i>ISO 15189 v přípravě</span>'),
    ('<span class="layer">Vision</span>', '<span class="layer">Vize</span>'),
    ('<p>One patient, four layers of early signals, one platform that connects them.</p>', '<p>Jeden pacient, čtyři vrstvy včasných signálů a jedna platforma, která je propojí.</p>'),
    ('<small>layers of one patient\'s health</small>', '<small>vrstvy zdraví jednoho pacienta</small>'),
    ('<i></i>Keep scrolling</span>', '<i></i>Pokračujte dál</span>'),
    ('<p class="hx-vcap">One patient. Four layers of early signals. One platform.</p>', '<p class="hx-vcap">Jeden pacient. Čtyři vrstvy včasných signálů. Jedna platforma.</p>'),
    # science
    ('<span class="label rv">Science</span>', '<span class="label rv">Věda</span>'),
    ('>Tested in hospitals before it reaches patients.</h2>', '>Ověřené v nemocnicích dřív, než se dostanou k pacientům.</h2>'),
    ('Every product goes through clinical studies with our partner hospitals and through EU certification as a medical device.',
     'Každý produkt prochází klinickými studiemi s partnerskými nemocnicemi a evropskou certifikací jako zdravotnický prostředek.'),
    ('<h4>Comparison of the Aireen system with telemedicine evaluation by an ophthalmologist: a real-world multicenter study of 1,274 patients</h4><span class="t">Study</span>',
     '<h4>Srovnání systému Aireen s telemedicínským hodnocením oftalmologem: multicentrická studie z praxe na 1 274 pacientech</h4><span class="t">Studie</span>'),
    ("<h4>Algorithms that look for Alzheimer's disease clinically validated</h4><span class=\"t\">Validation</span>",
     '<h4>Klinicky ověřené algoritmy, které hledají Alzheimerovu nemoc</h4><span class="t">Validace</span>'),
    ('<h4>Optomed Lumo handheld fundus camera approved for integration with Aireen in the EU</h4><span class="t">Partnership</span>',
     '<h4>Ruční funduskamera Optomed Lumo schválena pro integraci s Aireen v EU</h4><span class="t">Partnerství</span>'),
    ('<h4>EU MDR Class IIb certification for diabetic retinopathy, later extended to macular degeneration</h4><span class="t cert">Certification</span>',
     '<h4>Certifikace EU MDR třídy IIb pro diabetickou retinopatii, později rozšířená o makulární degeneraci</h4><span class="t cert">Certifikace</span>'),
    ('<h4>Screening reimbursed by Czech health insurers for patients with diabetes</h4><span class="t cert">Reimbursement</span>',
     '<h4>Screening hrazený zdravotními pojišťovnami pro pacienty s diabetem</h4><span class="t cert">Úhrada</span>'),
    ('<h3>Clinical research</h3><p>Studies with FN Motol, Military University Hospital Prague and Charles University. Clinicians help design every product.</p>',
     '<h3>Klinický výzkum</h3><p>Studie s FN Motol, Ústřední vojenskou nemocnicí a Univerzitou Karlovou. Na návrhu každého produktu se podílejí lékaři.</p>'),
    ('<h3>Regulatory and quality</h3><p>One team takes every venture through MDR and IVDR certification, with the EU AI Act built in from the start.</p>',
     '<h3>Regulace a kvalita</h3><p>Jeden tým provede každou firmu certifikací MDR a IVDR a od začátku počítá s evropským AI Actem.</p>'),
    ('<h3>Data infrastructure</h3><p>Pseudonymized, consented datasets built for machine learning, shared across ventures where the law allows it.</p>',
     '<h3>Datová infrastruktura</h3><p>Pseudonymizovaná data se souhlasem pacientů, připravená pro strojové učení a sdílená mezi firmami tam, kde to zákon dovoluje.</p>'),
    # goals
    ("<span class=\"label rv\">What we're building toward</span>", '<span class="label rv">Kam směřujeme</span>'),
    ('>Our ultimate goals</h2>', '>Naše hlavní cíle</h2>'),
    ('Two long-term bets that build on everything the four ventures learn about the same patient.', 'Dvě dlouhodobé sázky, které stavějí na všem, co se čtyři firmy dozvědí o stejném pacientovi.'),
    ('alt="Hand entering a sample code into a phone app"', 'alt="Ruka zadává kód vzorku do aplikace v telefonu"'),
    ('<span class="tag">Research</span>', '<span class="tag">Výzkum</span>'),
    ('<h3>DNA biobank</h3>', '<h3>DNA biobanka</h3>'),
    ("Turning variants of uncertain significance into answers. Today about a third of genetic variants in the largest public database still can't be called harmful or harmless.",
     'Z variant nejasného významu chceme udělat odpovědi. Zhruba u třetiny genetických variant v největší veřejné databázi dnes pořád nejde říct, jestli škodí, nebo ne.'),
    ('</b>Informed consent for every sample</li>', '</b>Informovaný souhlas u každého vzorku</li>'),
    ('</b>Pseudonymized data that grows into a biobank</li>', '</b>Pseudonymizovaná data, ze kterých roste biobanka</li>'),
    ('</b>AI that classifies uncertain variants</li>', '</b>AI, která zařadí nejasné varianty</li>'),
    ('Read our vision <svg', 'Přečíst naši vizi <svg'),
    ('alt="Early human embryo under a microscope"', 'alt="Rané lidské embryo pod mikroskopem"'),
    ('<h3>AI for gene editing prediction</h3>', '<h3>AI pro predikci genové editace</h3>'),
    ('<p>Predicting whether a gene therapy will work for a specific patient, and pinpointing edits that land in the wrong place in their DNA.</p>',
     '<p>Předpovědět, jestli genová terapie zabere u konkrétního pacienta, a najít úpravy, které v jeho DNA skončí na špatném místě.</p>'),
    ('</b>First release for academic research</li>', '</b>První verze pro akademický výzkum</li>'),
    ('</b>Then certification for clinical use</li>', '</b>Potom certifikace pro klinické použití</li>'),
    ('</b>In vitro validation</li>', '</b>Validace in vitro</li>'),
    ('Talk to our research team <svg', 'Napsat našemu výzkumnému týmu <svg'),
    ('subject=Gene%20editing%20research', 'subject=V%C3%BDzkum%20genov%C3%A9%20editace'),
    ('subject=Careers', 'subject=Kari%C3%A9ra'),
    ('https://www.channel-lab.com/en/', 'https://www.channel-lab.com/cs/'),
    # founder
    ("“Curing a chronic illness doesn't begin with a pill. It begins with <em>when</em> and how we read the disease.”",
     '„Léčba chronické nemoci nezačíná pilulkou. Začíná tím, <em>kdy</em> a jak nemoc přečteme.“'),
    ('<cite class="rv"><b>David Navrátil</b>, founder of Channel Lab</cite>', '<cite class="rv"><b>David Navrátil</b>, zakladatel Channel Lab</cite>'),
    # team
    ('<span class="label rv">Team</span>', '<span class="label rv">Tým</span>'),
    ('>Doctors, scientists and engineers on one team.</h2>', '>Lékaři, vědci a inženýři v jednom týmu.</h2>'),
    ('Meet the team <svg', 'Celý tým <svg'),
    (' on LinkedIn"', ' na LinkedInu"'),
    ('<span>Founder</span>', '<span>Zakladatel</span>'),
    ('<span>Chair of the Advisory Board</span>', '<span>Předseda poradního sboru</span>'),
    ('<span>CEO, Aireen</span>', '<span>CEO, Aireen</span>'),
    ('<span>Executive Director</span>', '<span>Výkonná ředitelka</span>'),
    ('<span>Science research</span>', '<span>Vědecký výzkum</span>'),
    ("More than 30 people work across Channel Lab and its ventures, plus clinical advisors in neurology, ophthalmology, pharmacology and genetics. We're hiring.",
     'V Channel Lab a jeho firmách pracuje přes 30 lidí a k tomu kliničtí poradci z neurologie, oftalmologie, farmakologie a genetiky. Hledáme další.'),
    ('>Open positions</a>', '>Volné pozice</a>'),
    # press
    ('<span class="label rv">In the press</span>', '<span class="label rv">Napsali o nás</span>'),
    ('>What journalists found when they looked closer.</h2>', '>Co novináři zjistili, když se podívali blíž.</h2>'),
    ('Coverage in Czech media. Headlines translated from Czech.', 'Články v českých médiích.'),
    ("“A phone is enough”: a Czech startup is trying to read Alzheimer's and Parkinson's from your voice",
     'Mobil postačí. Český startup se snaží z vašeho hlasu vyčíst Alzheimera či Parkinsona'),
    ('They built software that recognizes disease by looking into your eyes',
     'Vymysleli software, který pozná nemoc pohledem do vašich očí'),
    ('Misused medicines kill more people in Czechia than road accidents, say the makers of Molecula',
     'Špatně užívané léky v Česku zabijí víc lidí než nehody na silnicích, říkají autoři nové aplikace Molecula'),
    ("Czech medical startup has clinically validated algorithms that look for Alzheimer's",
     'Český medicínský startup má klinicky ověřenou funkčnost algoritmů hledajících Alzheimerovu nemoc'),
    ('.pr .ven::after{content:"Read in Czech ↗"}', '.pr .ven::after{content:"Číst článek ↗"}'),
    # contact
    ('<span class="label rv">Contact</span>', '<span class="label rv">Kontakt</span>'),
    (">Let's work together.</h2>", '>Pojďme spolupracovat.</h2>'),
    ('<h3>Investors</h3><p>Four medical AI companies, certified or in certification, on one shared platform.</p>',
     '<h3>Investoři</h3><p>Čtyři firmy se zdravotnickou AI, certifikované nebo v certifikaci, na jedné sdílené platformě.</p>'),
    ('<h3>Hospitals and clinicians</h3><p>Run a pilot, join a validation study or deploy a product in your clinic.</p>',
     '<h3>Nemocnice a lékaři</h3><p>Spusťte pilot, zapojte se do validační studie nebo nasaďte produkt ve své ordinaci.</p>'),
    ('<h3>Researchers</h3><p>You bring the science. We bring funding, IP strategy and the path to market.</p>',
     '<h3>Výzkumníci</h3><p>Vy přinesete vědu, my financování, strategii duševního vlastnictví a cestu na trh.</p>'),
    ('<h3>Press</h3><p>Media kits, interviews and expert comment on health tech and longevity.</p>',
     '<h3>Média</h3><p>Tiskové materiály, rozhovory a odborné komentáře ke zdravotnickým technologiím a dlouhověkosti.</p>'),
    ('subject=Investment', 'subject=Investice'),
    ('subject=Clinical%20partnership', 'subject=Klinick%C3%A1%20spolupr%C3%A1ce'),
    ('subject=Research"', 'subject=V%C3%BDzkum"'),
    ('subject=Press"', 'subject=M%C3%A9dia"'),
    # footer
    ('<h5>Ventures</h5>', '<h5>Firmy</h5>'),
    ('<h5>Company</h5><a href="#vision">Vision</a><a href="#evidence">Science</a><a href="#team">Team</a><a href="#press">Press</a>',
     '<h5>Společnost</h5><a href="#vision">Vize</a><a href="#evidence">Věda</a><a href="#team">Tým</a><a href="#press">Média</a>'),
    ('<h5>Contact</h5>', '<h5>Kontakt</h5>'),
    ('110 00 Prague 1, Czech Republic', '110 00 Praha 1'),
    ('<a href="#">Privacy</a> · <a href="#">Terms</a>', '<a href="#">Ochrana soukromí</a> · <a href="#">Podmínky</a>'),
    ("words:['BIOBANK','VUS','CRISPR','GENOME','FUTURE']", "words:['BIOBANKA','VUS','CRISPR','GENOM','BUDOUCNOST']"),
    # pattern words in JS
    ("words:['AIREEN','NEURONA','MOLECULA','GENOME','EARLY']", "words:['AIREEN','NEURONA','MOLECULA','GENOM','VČAS']"),
    ("words:['STUDY','VALIDATED','MDR IIB','EVIDENCE','1274 PATIENTS']", "words:['STUDIE','OVĚŘENO','MDR IIB','DŮKAZY','1274 PACIENTŮ']"),
    ("words:['EARLY','RETINA','GENOME','LONGEVITY','MOLECULA','AIREEN','NEURONA']", "words:['VČAS','SÍTNICE','GENOM','DLOUHOVĚKOST','MOLECULA','AIREEN','NEURONA']"),
    ("words:['HELLO','PARTNER','INVEST','RESEARCH','PILOT']", "words:['AHOJ','PARTNER','INVESTICE','VÝZKUM','PILOT']"),
]

cs = en
missing = []
for a, b in PAIRS:
    if a not in cs:
        missing.append(a[:90])
    cs = cs.replace(a, b)
if missing:
    raise SystemExit("Missing fragments:\n  " + "\n  ".join(missing))

cs = re.sub(r'(?<=["\'(])assets/', '../assets/', cs)
cs = cs.replace('<meta property="og:url" content="https://jkaizr.github.io/channel-lab-web-demo/">', '<meta property="og:url" content="https://jkaizr.github.io/channel-lab-web-demo/cs/">')
(ROOT / "cs").mkdir(exist_ok=True)
(ROOT / "cs" / "index.html").write_text(cs)
print(f"cs/index.html written, {len(PAIRS)} fragments translated")
