/* Bella Lunta Krk — Live Multilingual European AI Investor Concierge
   Reads assets/live-config.json (apiBaseUrl / apiBase, croatiaPhone, contactEmail, fallbackEmail).
   Live backend: POST /api/chat, /api/lead, /api/callback, /api/voice-session (OpenAI Realtime WebRTC).
   Falls back to built-in multilingual investor Q&A + browser queue when the backend is unreachable. */
(function () {
  "use strict";
  if (window.__bellaAILoaded) return; window.__bellaAILoaded = true;

  var SCRIPT = document.currentScript;
  var BASE = SCRIPT ? SCRIPT.src.replace(/assets\/bella-ai-agent\.js.*$/, "") : "";
  var CFG = { apiBase: "", apiBaseUrl: "", croatiaPhone: "", contactEmail: "info@bellaluntakrk.com", fallbackEmail: "bojan.paduh@gmail.com" };

  var LANGS = [
    ["hr","Hrvatski","hr-HR"],["en","English","en-GB"],["de","Deutsch","de-DE"],["it","Italiano","it-IT"],["sl","Slovenščina","sl-SI"],
    ["fr","Français","fr-FR"],["es","Español","es-ES"],["nl","Nederlands","nl-NL"],["pl","Polski","pl-PL"],["cs","Čeština","cs-CZ"],
    ["hu","Magyar","hu-HU"],["pt","Português","pt-PT"],["sv","Svenska","sv-SE"],["da","Dansk","da-DK"],["no","Norsk","nb-NO"],
    ["fi","Suomi","fi-FI"],["el","Ελληνικά","el-GR"],["ro","Română","ro-RO"],["bg","Български","bg-BG"],["sk","Slovenčina","sk-SK"],["bs","Bosanski","bs-BA"]
  ];
  function speechCode(l){ for (var i=0;i<LANGS.length;i++) if (LANGS[i][0]===l) return LANGS[i][2]; return "en-GB"; }
  function supported(l){ for (var i=0;i<LANGS.length;i++) if (LANGS[i][0]===l) return true; return false; }

  /* UI strings: fab|title|chat|apply|ph|welcome|chips(4)|name|org|email|phone|interest|ticket|country|message|consent|sendApply|callMe|voiceStart|voiceEnd|thanks|offline|listen|cbOk|tracks(6)|tickets(5)|cta */
  var T = {
  en:{fab:"Live AI Investor Concierge",title:"Live AI Investor Concierge",sub:"Bella Lunta Krk & Soldi · 21 languages",chat:"Chat",apply:"Apply / Callback",ph:"Ask about investing, partnership, Soldi…",
    welcome:"Welcome to Bella Lunta Krk! I'm your live AI investor concierge. Bella Lunta is the planned year-round sports, diving, kids and hospitality hub at the Lunta Stone Heart (45.0156406, 14.5641559) on Krk Island, powered by Soldi, the island's destination reward coin with 100 ideas. How would you like to join — as an investor, operator, sponsor or Soldi partner?",
    chips:["Why invest?","What is Soldi?","Partnership options","Apply now"],name:"Full name",org:"Organisation",email:"Email",phone:"Phone (with country code)",interest:"Interest",ticket:"Investment / support level",country:"Country",message:"Message",consent:"I agree to be contacted by Bella Lunta Krk.",
    sendApply:"Send application",callMe:"📞 Call me now (instant AI callback)",voiceStart:"🎙 Start live voice call",voiceEnd:"End voice call",thanks:"Thank you! Your application is received — our team will contact you shortly.",offline:"Saved. You can also email us directly:",listen:"Listening…",cbOk:"Calling you now — please pick up!",
    tracks:["Equity or project investment","Operator (diving, courts, kids, hospitality)","Sponsor / brand partner","Soldi pilot merchant / technology","Public institution","Other"],tickets:["Not applicable","Under €100,000","€100,000 – €500,000","€500,000 – €2 million","Over €2 million"],cta:"Talk to our Live AI Investor Concierge"},
  hr:{fab:"AI investicijski concierge",title:"AI investicijski concierge uživo",sub:"Bella Lunta Krk & Soldi · 21 jezik",chat:"Razgovor",apply:"Prijava / Poziv",ph:"Pitajte o ulaganju, partnerstvu, Soldima…",
    welcome:"Dobrodošli u Bella Lunta Krk! Ja sam vaš AI investicijski concierge uživo. Bella Lunta je planirano cjelogodišnje središte sporta, ronjenja, djece i ugostiteljstva kod kamenog srca na Lunti (45.0156406, 14.5641559) na otoku Krku, uz Soldi — otočki nagradni novčić sa 100 ideja. Kako se želite pridružiti — kao investitor, operator, sponzor ili Soldi partner?",
    chips:["Zašto ulagati?","Što je Soldi?","Mogućnosti partnerstva","Prijavi se"],name:"Ime i prezime",org:"Organizacija",email:"E-mail",phone:"Telefon (s pozivnim brojem)",interest:"Interes",ticket:"Razina ulaganja / podrške",country:"Država",message:"Poruka",consent:"Slažem se da me Bella Lunta Krk kontaktira.",
    sendApply:"Pošalji prijavu",callMe:"📞 Nazovite me sada (AI povratni poziv)",voiceStart:"🎙 Pokreni glasovni poziv uživo",voiceEnd:"Završi poziv",thanks:"Hvala! Vaša prijava je zaprimljena — naš tim će vas uskoro kontaktirati.",offline:"Spremljeno. Možete nam pisati i izravno:",listen:"Slušam…",cbOk:"Zovemo vas sada — molimo javite se!",
    tracks:["Vlasničko ili projektno ulaganje","Operator (ronjenje, tereni, djeca, ugostiteljstvo)","Sponzor / brend partner","Soldi pilot trgovac / tehnologija","Javna institucija","Ostalo"],tickets:["Nije primjenjivo","Do €100.000","€100.000 – €500.000","€500.000 – €2 milijuna","Više od €2 milijuna"],cta:"Razgovarajte s našim AI investicijskim conciergeem"},
  de:{fab:"Live-KI-Investoren-Concierge",title:"Live-KI-Investoren-Concierge",sub:"Bella Lunta Krk & Soldi · 21 Sprachen",chat:"Chat",apply:"Bewerbung / Rückruf",ph:"Fragen zu Investition, Partnerschaft, Soldi…",
    welcome:"Willkommen bei Bella Lunta Krk! Ich bin Ihr Live-KI-Investoren-Concierge. Bella Lunta ist das geplante ganzjährige Sport-, Tauch-, Kinder- und Hospitality-Zentrum am steinernen Lunta-Herz (45.0156406, 14.5641559) auf der Insel Krk, ergänzt durch Soldi, die Destinations-Prämienmünze mit 100 Ideen. Wie möchten Sie mitmachen — als Investor, Betreiber, Sponsor oder Soldi-Partner?",
    chips:["Warum investieren?","Was ist Soldi?","Partnerschaften","Jetzt bewerben"],name:"Vollständiger Name",org:"Organisation",email:"E-Mail",phone:"Telefon (mit Ländervorwahl)",interest:"Interesse",ticket:"Investitions-/Supportniveau",country:"Land",message:"Nachricht",consent:"Ich bin einverstanden, von Bella Lunta Krk kontaktiert zu werden.",
    sendApply:"Bewerbung senden",callMe:"📞 Jetzt anrufen (KI-Rückruf)",voiceStart:"🎙 Live-Sprachanruf starten",voiceEnd:"Anruf beenden",thanks:"Danke! Ihre Bewerbung ist eingegangen — unser Team meldet sich in Kürze.",offline:"Gespeichert. Sie können uns auch direkt schreiben:",listen:"Ich höre zu…",cbOk:"Wir rufen Sie jetzt an — bitte abnehmen!",
    tracks:["Beteiligung oder Projektinvestition","Betreiber (Tauchen, Plätze, Kinder, Hospitality)","Sponsor / Markenpartner","Soldi-Pilot-Händler / Technologie","Öffentliche Institution","Sonstiges"],tickets:["Nicht zutreffend","Unter 100.000 €","100.000 € – 500.000 €","500.000 € – 2 Mio. €","Über 2 Mio. €"],cta:"Sprechen Sie mit unserem Live-KI-Investoren-Concierge"},
  it:{fab:"Concierge IA investitori",title:"Concierge IA investitori live",sub:"Bella Lunta Krk & Soldi · 21 lingue",chat:"Chat",apply:"Candidatura / Richiamata",ph:"Chiedi di investimenti, partnership, Soldi…",
    welcome:"Benvenuti a Bella Lunta Krk! Sono il vostro concierge IA per investitori. Bella Lunta è il futuro polo tutto l'anno per sport, immersioni, bambini e ospitalità presso il Cuore di pietra di Lunta (45.0156406, 14.5641559) sull'isola di Krk, con Soldi, la moneta premio della destinazione con 100 idee. Come volete partecipare — investitore, gestore, sponsor o partner Soldi?",
    chips:["Perché investire?","Cos'è Soldi?","Partnership","Candidati ora"],name:"Nome e cognome",org:"Organizzazione",email:"Email",phone:"Telefono (con prefisso)",interest:"Interesse",ticket:"Livello di investimento / supporto",country:"Paese",message:"Messaggio",consent:"Accetto di essere contattato da Bella Lunta Krk.",
    sendApply:"Invia candidatura",callMe:"📞 Chiamami ora (richiamata IA)",voiceStart:"🎙 Avvia chiamata vocale live",voiceEnd:"Termina chiamata",thanks:"Grazie! La candidatura è stata ricevuta — vi contatteremo presto.",offline:"Salvato. Potete anche scriverci direttamente:",listen:"In ascolto…",cbOk:"Vi stiamo chiamando — rispondete!",
    tracks:["Investimento in equity o progetto","Gestore (immersioni, campi, bambini, ospitalità)","Sponsor / brand partner","Esercente pilota Soldi / tecnologia","Ente pubblico","Altro"],tickets:["Non applicabile","Meno di €100.000","€100.000 – €500.000","€500.000 – €2 milioni","Oltre €2 milioni"],cta:"Parla con il nostro concierge IA per investitori"},
  sl:{fab:"AI svetovalec za vlagatelje",title:"AI svetovalec za vlagatelje v živo",sub:"Bella Lunta Krk & Soldi · 21 jezikov",chat:"Klepet",apply:"Prijava / Klic",ph:"Vprašajte o naložbi, partnerstvu, Soldi…",
    welcome:"Dobrodošli v Bella Lunta Krk! Sem vaš AI svetovalec za vlagatelje. Bella Lunta je načrtovano celoletno središče športa, potapljanja, otrok in gostinstva pri kamnitem srcu na Lunti (45.0156406, 14.5641559) na otoku Krku, skupaj s Soldi — destinacijskim nagradnim kovancem s 100 idejami. Kako se želite pridružiti — kot vlagatelj, upravljavec, sponzor ali Soldi partner?",
    chips:["Zakaj vlagati?","Kaj je Soldi?","Partnerstva","Prijavi se"],name:"Ime in priimek",org:"Organizacija",email:"E-pošta",phone:"Telefon (s klicno kodo)",interest:"Zanimanje",ticket:"Raven naložbe / podpore",country:"Država",message:"Sporočilo",consent:"Strinjam se, da me Bella Lunta Krk kontaktira.",
    sendApply:"Pošlji prijavo",callMe:"📞 Pokličite me zdaj (AI povratni klic)",voiceStart:"🎙 Začni glasovni klic v živo",voiceEnd:"Končaj klic",thanks:"Hvala! Vaša prijava je prejeta — kmalu vas bomo kontaktirali.",offline:"Shranjeno. Lahko nam pišete tudi neposredno:",listen:"Poslušam…",cbOk:"Kličemo vas — prosimo, oglasite se!",
    tracks:["Lastniška ali projektna naložba","Upravljavec (potapljanje, igrišča, otroci, gostinstvo)","Sponzor / partner blagovne znamke","Soldi pilotni trgovec / tehnologija","Javna institucija","Drugo"],tickets:["Ni relevantno","Do €100.000","€100.000 – €500.000","€500.000 – €2 milijona","Več kot €2 milijona"],cta:"Pogovarjajte se z našim AI svetovalcem za vlagatelje"},
  bs:{fab:"AI investicijski concierge",title:"AI investicijski concierge uživo",sub:"Bella Lunta Krk & Soldi · 21 jezik",chat:"Razgovor",apply:"Prijava / Poziv",ph:"Pitajte o ulaganju, partnerstvu, Soldima…",
    welcome:"Dobrodošli u Bella Lunta Krk! Ja sam vaš AI investicijski concierge uživo. Bella Lunta je planirani cjelogodišnji centar sporta, ronjenja, djece i ugostiteljstva kod kamenog srca na Lunti (45.0156406, 14.5641559) na otoku Krku, uz Soldi — destinacijski nagradni novčić sa 100 ideja. Kako se želite pridružiti — kao investitor, operator, sponzor ili Soldi partner?",
    chips:["Zašto ulagati?","Šta je Soldi?","Partnerstva","Prijavi se"],name:"Ime i prezime",org:"Organizacija",email:"E-mail",phone:"Telefon (sa pozivnim brojem)",interest:"Interes",ticket:"Nivo ulaganja / podrške",country:"Država",message:"Poruka",consent:"Slažem se da me Bella Lunta Krk kontaktira.",
    sendApply:"Pošalji prijavu",callMe:"📞 Pozovite me sada (AI povratni poziv)",voiceStart:"🎙 Pokreni glasovni poziv uživo",voiceEnd:"Završi poziv",thanks:"Hvala! Vaša prijava je zaprimljena — uskoro ćemo vas kontaktirati.",offline:"Sačuvano. Možete nam pisati i direktno:",listen:"Slušam…",cbOk:"Zovemo vas sada — molimo javite se!",
    tracks:["Vlasničko ili projektno ulaganje","Operator (ronjenje, tereni, djeca, ugostiteljstvo)","Sponzor / brend partner","Soldi pilot trgovac / tehnologija","Javna institucija","Ostalo"],tickets:["Nije primjenjivo","Do €100.000","€100.000 – €500.000","€500.000 – €2 miliona","Više od €2 miliona"],cta:"Razgovarajte s našim AI investicijskim conciergeem"}
  };
  /* Compact UI for the other European languages (welcome message comes from the live multilingual backend). */
  var C = {
  fr:["Concierge IA investisseurs","Discuter","Candidature / Rappel","Posez votre question…","Pourquoi investir ?","Qu'est-ce que Soldi ?","Partenariats","Postuler","Nom complet","Organisation","E-mail","Téléphone (avec indicatif)","Intérêt","Pays","Message","Envoyer","📞 Appelez-moi","🎙 Appel vocal en direct","Merci ! Votre candidature est reçue."],
  es:["Concierge IA para inversores","Chat","Solicitud / Llamada","Pregunte lo que quiera…","¿Por qué invertir?","¿Qué es Soldi?","Alianzas","Solicitar","Nombre completo","Organización","Correo","Teléfono (con prefijo)","Interés","País","Mensaje","Enviar","📞 Llámame ahora","🎙 Iniciar llamada de voz","¡Gracias! Hemos recibido su solicitud."],
  nl:["Live AI-investeerdersconcierge","Chat","Aanmelden / Terugbellen","Stel uw vraag…","Waarom investeren?","Wat is Soldi?","Partnerschappen","Nu aanmelden","Volledige naam","Organisatie","E-mail","Telefoon (met landcode)","Interesse","Land","Bericht","Versturen","📞 Bel mij nu","🎙 Start live gesprek","Dank u! Uw aanmelding is ontvangen."],
  pl:["Konsjerż AI dla inwestorów","Czat","Zgłoszenie / Oddzwonienie","Zadaj pytanie…","Dlaczego inwestować?","Czym jest Soldi?","Partnerstwo","Zgłoś się","Imię i nazwisko","Organizacja","E-mail","Telefon (z kierunkowym)","Zainteresowanie","Kraj","Wiadomość","Wyślij","📞 Zadzwoń do mnie","🎙 Rozpocznij rozmowę głosową","Dziękujemy! Zgłoszenie przyjęte."],
  cs:["AI konzultant pro investory","Chat","Přihláška / Zavolání","Zeptejte se…","Proč investovat?","Co je Soldi?","Partnerství","Přihlásit se","Jméno a příjmení","Organizace","E-mail","Telefon (s předvolbou)","Zájem","Země","Zpráva","Odeslat","📞 Zavolejte mi","🎙 Spustit hlasový hovor","Děkujeme! Přihláška přijata."],
  hu:["AI befektetői concierge","Csevegés","Jelentkezés / Visszahívás","Kérdezzen…","Miért fektessen be?","Mi az a Soldi?","Partnerség","Jelentkezem","Teljes név","Szervezet","E-mail","Telefon (országkóddal)","Érdeklődés","Ország","Üzenet","Küldés","📞 Hívjanak most","🎙 Élő hanghívás indítása","Köszönjük! Jelentkezését megkaptuk."],
  pt:["Concierge IA para investidores","Chat","Candidatura / Chamada","Pergunte o que quiser…","Porquê investir?","O que é o Soldi?","Parcerias","Candidatar","Nome completo","Organização","E-mail","Telefone (com indicativo)","Interesse","País","Mensagem","Enviar","📞 Liguem-me agora","🎙 Iniciar chamada de voz","Obrigado! Candidatura recebida."],
  sv:["AI-concierge för investerare","Chatt","Ansökan / Återuppringning","Ställ en fråga…","Varför investera?","Vad är Soldi?","Partnerskap","Ansök nu","Fullständigt namn","Organisation","E-post","Telefon (med landskod)","Intresse","Land","Meddelande","Skicka","📞 Ring mig nu","🎙 Starta live-röstsamtal","Tack! Din ansökan är mottagen."],
  da:["AI-concierge for investorer","Chat","Ansøgning / Opkald","Stil et spørgsmål…","Hvorfor investere?","Hvad er Soldi?","Partnerskaber","Ansøg nu","Fulde navn","Organisation","E-mail","Telefon (med landekode)","Interesse","Land","Besked","Send","📞 Ring mig op","🎙 Start live stemmeopkald","Tak! Din ansøgning er modtaget."],
  no:["AI-concierge for investorer","Chat","Søknad / Tilbakeringing","Still et spørsmål…","Hvorfor investere?","Hva er Soldi?","Partnerskap","Søk nå","Fullt navn","Organisasjon","E-post","Telefon (med landskode)","Interesse","Land","Melding","Send","📞 Ring meg nå","🎙 Start live talesamtale","Takk! Søknaden er mottatt."],
  fi:["Sijoittajien AI-concierge","Keskustelu","Hakemus / Soittopyyntö","Kysy mitä vain…","Miksi sijoittaa?","Mikä on Soldi?","Kumppanuudet","Hae nyt","Koko nimi","Organisaatio","Sähköposti","Puhelin (maatunnuksella)","Kiinnostus","Maa","Viesti","Lähetä","📞 Soittakaa minulle","🎙 Aloita live-puhelu","Kiitos! Hakemuksesi on vastaanotettu."],
  el:["AI concierge επενδυτών","Συνομιλία","Αίτηση / Κλήση","Ρωτήστε μας…","Γιατί να επενδύσω;","Τι είναι το Soldi;","Συνεργασίες","Αίτηση","Ονοματεπώνυμο","Οργανισμός","E-mail","Τηλέφωνο (με κωδικό)","Ενδιαφέρον","Χώρα","Μήνυμα","Αποστολή","📞 Καλέστε με τώρα","🎙 Έναρξη ζωντανής κλήσης","Ευχαριστούμε! Η αίτησή σας ελήφθη."],
  ro:["Concierge AI pentru investitori","Chat","Aplicare / Reapel","Întrebați orice…","De ce să investesc?","Ce este Soldi?","Parteneriate","Aplică acum","Nume complet","Organizație","E-mail","Telefon (cu prefix)","Interes","Țară","Mesaj","Trimite","📞 Sunați-mă acum","🎙 Pornește apelul vocal","Mulțumim! Cererea a fost primită."],
  bg:["AI консиерж за инвеститори","Чат","Заявка / Обаждане","Попитайте…","Защо да инвестирам?","Какво е Soldi?","Партньорства","Кандидатствай","Име и фамилия","Организация","Имейл","Телефон (с код)","Интерес","Държава","Съобщение","Изпрати","📞 Обадете ми се","🎙 Започни гласово обаждане","Благодарим! Заявката е получена."],
  sk:["AI konzultant pre investorov","Chat","Prihláška / Zavolanie","Opýtajte sa…","Prečo investovať?","Čo je Soldi?","Partnerstvá","Prihlásiť sa","Meno a priezvisko","Organizácia","E-mail","Telefón (s predvoľbou)","Záujem","Krajina","Správa","Odoslať","📞 Zavolajte mi","🎙 Spustiť hlasový hovor","Ďakujeme! Prihláška prijatá."]
  };
  Object.keys(C).forEach(function(k){ var a=C[k], e=T.en; T[k]={fab:a[0],title:a[0],sub:e.sub,chat:a[1],apply:a[2],ph:a[3],welcome:e.welcome,chips:[a[4],a[5],a[6],a[7]],
    name:a[8],org:a[9],email:a[10],phone:a[11],interest:a[12],ticket:e.ticket,country:a[13],message:a[14],consent:e.consent,sendApply:a[15],callMe:a[16],voiceStart:a[17],voiceEnd:e.voiceEnd,
    thanks:a[18],offline:e.offline,listen:e.listen,cbOk:e.cbOk,tracks:e.tracks,tickets:e.tickets,cta:a[0]}; });
  function t(){ return T[lang] || T.en; }

  var lang = "en", history = [], sessionId = null, muted = false, recog = null, listening = false;

  function detectLang(){
    try { var s = localStorage.getItem("bl-ai-lang"); if (s && supported(s)) return s; } catch(e){}
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || "en"];
    for (var i=0;i<list.length;i++){ var c = String(list[i]).toLowerCase().split("-")[0]; if (c==="nb"||c==="nn") c="no"; if (c==="sh"||c==="sr") c="hr"; if (supported(c)) return c; }
    return "en";
  }
  function apiBase(){ return String(CFG.apiBaseUrl || CFG.apiBase || "").replace(/\/+$/, ""); }
  function post(path, body, timeout){
    var b = apiBase(); if (!b) return Promise.reject(new Error("no api"));
    var ctl = window.AbortController ? new AbortController() : null;
    var to = setTimeout(function(){ ctl && ctl.abort(); }, timeout || 45000);
    return fetch(b + path, { method:"POST", headers:{"Content-Type":"application/json","Accept":"application/json"}, body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined })
      .then(function(r){ clearTimeout(to); if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); }, function(e){ clearTimeout(to); throw e; });
  }
  function queue(key, item){ try { var q = JSON.parse(localStorage.getItem(key) || "[]"); q.push(item); localStorage.setItem(key, JSON.stringify(q)); } catch(e){} }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function el(tag, cls, html){ var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  /* ---------- built-in fallback knowledge (EN/HR/DE/IT/SL, others EN) ---------- */
  var KB = {
   en:{soldi:"Soldi is Krk Island's destination reward coin: visitors and locals earn Soldi for sport, diving, kids activities, local spending, eco actions and off-season visits, and spend them at island cafés, konobe, activities and events. There are 100 proven ideas across 10 categories, from dive-log bonuses to Camino Krk trail checkpoints and the Heart Photo Portal.",
       why:"Grad Krk recorded about 1.43 million overnights in 2025 (262,381 arrivals), but 52.7% fall in July–August. Bella Lunta Krk turns Lunta into a year-round coastal hub for sport, diving, kids and hospitality — exactly the gap investors and operators can fill. Would you like to apply as an investor or partner?",
       partner:"You can join as an equity or project investor, an operator for diving, courts, kids programmes or hospitality, a sponsor or brand partner, a Soldi pilot merchant or technology partner, or a public institution. Shall I open the quick application for you?",
       loc:"Bella Lunta is at Lunta, next to the town of Krk on Krk Island, Croatia — at the Lunta Stone Heart, 45.0156406, 14.5641559, in the Lunta sport and recreation zone by the coast.",
       def:"Bella Lunta Krk is the planned year-round sports, diving, kids and hospitality hub at Lunta on Krk Island, together with Soldi, the island reward coin. Investors, operators, sponsors and Soldi partners are warmly invited to join. Would you like me to open the quick application or arrange a call?"},
   hr:{soldi:"Soldi je nagradni novčić otoka Krka: posjetitelji i domaći skupljaju Solde za sport, ronjenje, dječje aktivnosti, lokalnu potrošnju, eko akcije i dolaske izvan sezone te ih troše u otočkim kafićima, konobama, aktivnostima i na događanjima. Postoji 100 provjerenih ideja u 10 kategorija.",
       why:"Grad Krk je 2025. zabilježio oko 1,43 milijuna noćenja (262.381 dolazaka), ali 52,7% otpada na srpanj i kolovoz. Bella Lunta Krk pretvara Luntu u cjelogodišnje obalno središte sporta, ronjenja, djece i ugostiteljstva — upravo prostor za investitore i partnere. Želite li se prijaviti?",
       partner:"Možete se pridružiti kao investitor, operator za ronjenje, terene, dječje programe ili ugostiteljstvo, sponzor, Soldi pilot partner ili javna institucija. Da otvorim brzu prijavu?",
       loc:"Bella Lunta nalazi se na Lunti, uz grad Krk na otoku Krku — kod kamenog srca na Lunti, 45.0156406, 14.5641559, u sportsko-rekreacijskoj zoni Lunta uz more.",
       def:"Bella Lunta Krk je planirano cjelogodišnje središte sporta, ronjenja, djece i ugostiteljstva na Lunti na otoku Krku, zajedno sa Soldima. Investitori, operatori, sponzori i Soldi partneri su dobrodošli. Želite li otvoriti prijavu ili dogovoriti poziv?"},
   de:{soldi:"Soldi ist die Prämienmünze der Insel Krk: Gäste und Einheimische sammeln Soldi für Sport, Tauchen, Kinderaktivitäten, lokale Einkäufe, Öko-Aktionen und Besuche außerhalb der Saison und lösen sie bei Cafés, Konobas, Aktivitäten und Events ein. Es gibt 100 Ideen in 10 Kategorien.",
       why:"Die Stadt Krk verzeichnete 2025 rund 1,43 Millionen Übernachtungen, davon 52,7% im Juli und August. Bella Lunta Krk macht aus Lunta ein ganzjähriges Küstenzentrum für Sport, Tauchen, Kinder und Hospitality — genau die Lücke für Investoren und Partner. Möchten Sie sich bewerben?",
       partner:"Sie können als Investor, Betreiber, Sponsor, Soldi-Pilotpartner oder öffentliche Institution mitmachen. Soll ich die Kurzbewerbung öffnen?",
       loc:"Bella Lunta liegt in Lunta, neben der Stadt Krk auf der Insel Krk — am steinernen Lunta-Herz, 45.0156406, 14.5641559.",
       def:"Bella Lunta Krk ist das geplante ganzjährige Sport-, Tauch-, Kinder- und Hospitality-Zentrum in Lunta auf der Insel Krk, zusammen mit Soldi. Investoren und Partner sind herzlich eingeladen. Soll ich die Bewerbung öffnen oder einen Anruf arrangieren?"},
   it:{soldi:"Soldi è la moneta premio dell'isola di Krk: visitatori e residenti guadagnano Soldi per sport, immersioni, attività per bambini, acquisti locali, azioni ecologiche e visite fuori stagione, e li spendono nei locali e nelle attività dell'isola. Ci sono 100 idee in 10 categorie.",
       why:"La città di Krk ha registrato circa 1,43 milioni di pernottamenti nel 2025, di cui il 52,7% a luglio e agosto. Bella Lunta Krk trasforma Lunta in un polo costiero tutto l'anno per sport, immersioni, bambini e ospitalità. Volete candidarvi?",
       partner:"Potete partecipare come investitore, gestore, sponsor, partner pilota Soldi o ente pubblico. Apro la candidatura rapida?",
       loc:"Bella Lunta si trova a Lunta, accanto alla città di Krk sull'isola di Krk — presso il Cuore di pietra di Lunta, 45.0156406, 14.5641559.",
       def:"Bella Lunta Krk è il futuro polo tutto l'anno per sport, immersioni, bambini e ospitalità a Lunta sull'isola di Krk, insieme a Soldi. Investitori e partner sono i benvenuti. Apro la candidatura o organizzo una chiamata?"},
   sl:{soldi:"Soldi je nagradni kovanec otoka Krka: obiskovalci in domačini zbirajo Soldije za šport, potapljanje, otroške dejavnosti, lokalno potrošnjo in eko dejanja ter jih porabijo pri otoških ponudnikih. Obstaja 100 idej v 10 kategorijah.",
       why:"Mesto Krk je leta 2025 zabeležilo okoli 1,43 milijona nočitev, od tega 52,7% julija in avgusta. Bella Lunta Krk spreminja Lunto v celoletno obalno središče športa, potapljanja, otrok in gostinstva. Se želite prijaviti?",
       partner:"Pridružite se lahko kot vlagatelj, upravljavec, sponzor, Soldi pilotni partner ali javna institucija. Naj odprem hitro prijavo?",
       loc:"Bella Lunta je na Lunti, ob mestu Krk na otoku Krku — pri kamnitem srcu na Lunti, 45.0156406, 14.5641559.",
       def:"Bella Lunta Krk je načrtovano celoletno središče športa, potapljanja, otrok in gostinstva na Lunti na otoku Krku, skupaj s Soldi. Vlagatelji in partnerji so dobrodošli. Naj odprem prijavo ali dogovorim klic?"}
  };
  function fallbackAnswer(msg){
    var k = KB[lang] || (lang==="bs" ? KB.hr : KB.en), m = msg.toLowerCase();
    if (/soldi|coin|kovan|monet|münz|reward|nagrad/.test(m)) return k.soldi;
    if (/why|invest|zašto|zasto|warum|perch|zakaj|return|povrat/.test(m)) return k.why;
    if (/partner|sponsor|sponzor|operator|join|pridru|mitmach|partecip/.test(m)) return k.partner;
    if (/where|location|gdje|gdje|wo |dove|kje|heart|srce/.test(m)) return k.loc;
    return k.def;
  }

  /* ---------- UI ---------- */
  var fab, panel, msgs, input, chips, micBtn, muteBtn, statusEl, chatPane, applyPane, langSel, form;

  function build(){
    fab = el("button","bla-fab"); fab.type="button"; fab.setAttribute("aria-label","Live AI Investor Concierge");
    fab.innerHTML = '<span class="bla-ico">♥</span><span class="bla-fab-txt"></span>';
    fab.addEventListener("click", function(){ toggle(true); });
    panel = el("div","bla-panel"); panel.setAttribute("role","dialog"); panel.setAttribute("aria-label","Bella Lunta Krk Live AI Investor Concierge");
    var opts = LANGS.map(function(l){ return '<option value="'+l[0]+'">'+l[1]+'</option>'; }).join("");
    panel.innerHTML =
      '<div class="bla-head"><div class="bla-head-row"><span class="bla-avatar">♥</span><div class="bla-title"><b class="bla-h-title"></b><small class="bla-h-sub"></small></div>' +
      '<select class="bla-lang" aria-label="Language">'+opts+'</select>' +
      '<button type="button" class="bla-hbtn bla-mute" title="Mute / unmute voice">🔊</button>' +
      '<button type="button" class="bla-hbtn bla-close" aria-label="Close">✕</button></div>' +
      '<div class="bla-tabs"><button type="button" class="bla-tab bla-tab-chat" aria-selected="true"></button><button type="button" class="bla-tab bla-tab-apply" aria-selected="false"></button></div></div>' +
      '<div class="bla-body"><div class="bla-chat"><div class="bla-msgs" aria-live="polite"></div><div class="bla-chips"></div>' +
      '<div class="bla-input"><button type="button" class="bla-ibtn bla-voice" title="Live voice">🎙</button><input type="text" autocomplete="off"><button type="button" class="bla-ibtn bla-mic" title="Speak">🎤</button><button type="button" class="bla-ibtn send bla-send" title="Send">➤</button></div>' +
      '<div class="bla-status"></div><a class="bla-call-line" href="#" hidden></a></div>' +
      '<div class="bla-apply"><h3 class="bla-a-title"></h3><p class="bla-a-sub"></p>' +
      '<form novalidate><input class="bla-hp" type="text" name="website" tabindex="-1" autocomplete="off">' +
      '<div class="bla-mode"><button type="button" data-mode="apply" aria-pressed="true"></button><button type="button" data-mode="callback" aria-pressed="false"></button></div>' +
      '<div class="bla-grid">' +
      '<div class="bla-f"><label data-l="name"></label><input name="name" required autocomplete="name"></div>' +
      '<div class="bla-f"><label data-l="org"></label><input name="org" autocomplete="organization"></div>' +
      '<div class="bla-f"><label data-l="email"></label><input name="email" type="email" autocomplete="email"></div>' +
      '<div class="bla-f"><label data-l="phone"></label><input name="phone" type="tel" autocomplete="tel" placeholder="+385…"></div>' +
      '<div class="bla-f"><label data-l="interest"></label><select name="interest"></select></div>' +
      '<div class="bla-f"><label data-l="ticket"></label><select name="ticket"></select></div>' +
      '<div class="bla-f full"><label data-l="country"></label><input name="country" autocomplete="country-name"></div>' +
      '<div class="bla-f full"><label data-l="message"></label><textarea name="message"></textarea></div>' +
      '<div class="bla-f full"><label class="bla-consent"><input type="checkbox" name="consent" required> <span data-l="consent"></span></label></div>' +
      '</div><button type="submit" class="bla-submit"></button><button type="button" class="bla-submit bla-callme" style="background:#0b3b4a;color:#fff;margin-top:8px"></button>' +
      '<div class="bla-result" role="status"></div><a class="bla-phone" href="#" hidden></a></form></div></div>';
    document.body.appendChild(fab); document.body.appendChild(panel);
    msgs = panel.querySelector(".bla-msgs"); input = panel.querySelector(".bla-input input"); chips = panel.querySelector(".bla-chips");
    micBtn = panel.querySelector(".bla-mic"); muteBtn = panel.querySelector(".bla-mute"); statusEl = panel.querySelector(".bla-status");
    chatPane = panel.querySelector(".bla-chat"); applyPane = panel.querySelector(".bla-apply"); langSel = panel.querySelector(".bla-lang"); form = panel.querySelector("form");

    panel.querySelector(".bla-close").addEventListener("click", function(){ toggle(false); });
    panel.querySelector(".bla-tab-chat").addEventListener("click", function(){ tab("chat"); });
    panel.querySelector(".bla-tab-apply").addEventListener("click", function(){ tab("apply"); });
    langSel.addEventListener("change", function(){ setLang(langSel.value, true); });
    muteBtn.addEventListener("click", function(){ muted = !muted; muteBtn.textContent = muted ? "🔇" : "🔊"; muteBtn.setAttribute("aria-pressed", String(muted)); if (muted) { try{speechSynthesis.cancel();}catch(e){} if (remoteAudio) remoteAudio.muted = true; } else if (remoteAudio) remoteAudio.muted = false; });
    panel.querySelector(".bla-send").addEventListener("click", function(){ send(input.value); });
    input.addEventListener("keydown", function(e){ if (e.key === "Enter") { e.preventDefault(); send(input.value); } });
    micBtn.addEventListener("click", toggleDictation);
    panel.querySelector(".bla-voice").addEventListener("click", function(){ if (rtc) stopVoice(); else startVoice(); });
    form.addEventListener("submit", function(e){ e.preventDefault(); submitLead(mode); });
    panel.querySelector(".bla-callme").addEventListener("click", function(){ submitLead("callback"); });
    panel.querySelectorAll(".bla-mode button").forEach(function(b){ b.addEventListener("click", function(){ setMode(b.dataset.mode); }); });
    document.addEventListener("click", function(e){ var c = e.target.closest && e.target.closest("[data-bella-ai-open]"); if (c) { e.preventDefault(); toggle(true, c.getAttribute("data-bella-ai-open")); } });
    document.addEventListener("keydown", function(e){ if (e.key === "Escape") toggle(false); });
    if (!SR()) micBtn.disabled = true;
  }
  var mode = "apply";
  function setMode(m){ mode = m; panel.querySelectorAll(".bla-mode button").forEach(function(b){ b.setAttribute("aria-pressed", String(b.dataset.mode === m)); }); }
  function tab(which){
    var isChat = which !== "apply";
    chatPane.classList.toggle("hidden", !isChat); applyPane.classList.toggle("active", !isChat);
    panel.querySelector(".bla-tab-chat").setAttribute("aria-selected", String(isChat));
    panel.querySelector(".bla-tab-apply").setAttribute("aria-selected", String(!isChat));
  }
  function toggle(open, which){
    panel.classList.toggle("open", open); fab.style.display = open ? "none" : "";
    if (open) { tab(which === "apply" ? "apply" : "chat"); if (!msgs.children.length) greet(); setTimeout(function(){ if (which !== "apply") input.focus(); }, 50); }
    else { stopDictation(); }
  }
  var HELLO={hr:"Bok",bs:"Zdravo",en:"Hello",de:"Hallo",it:"Ciao",sl:"Živjo",fr:"Bonjour",es:"Hola",nl:"Hallo",pl:"Dzień dobry",cs:"Dobrý den",hu:"Jó napot",pt:"Olá",sv:"Hej",da:"Hej",no:"Hei",fi:"Hei",el:"Γεια σας",ro:"Bună ziua",bg:"Здравейте",sk:"Dobrý deň"};
  function greet(){
    addMsg("bot", t().welcome);
    if (apiBase()) post("/api/chat", { message: HELLO[lang] || "Hello", language: lang, session_id: sessionId }, 30000).then(function(d){
      if (d && d.ok && d.reply) { sessionId = d.session_id || sessionId; if (msgs.children.length === 1) { msgs.innerHTML = ""; addMsg("bot", d.reply); } }
    }).catch(function(){});
  }
  function addMsg(who, text){ var m = el("div","bla-msg "+who); m.textContent = text; msgs.appendChild(m); msgs.scrollTop = msgs.scrollHeight; return m; }
  function setStatus(s){ statusEl.textContent = s || ""; }

  function setLang(l, user){
    if (!supported(l)) l = "en";
    lang = l; if (user) { try { localStorage.setItem("bl-ai-lang", l); } catch(e){} }
    langSel.value = l; applyStrings();
    if (user && msgs.children.length) { var w = addMsg("bot", t().welcome); }
  }
  function applyStrings(){
    var s = t();
    fab.querySelector(".bla-fab-txt").textContent = s.fab;
    panel.querySelector(".bla-h-title").textContent = s.title; panel.querySelector(".bla-h-sub").textContent = s.sub;
    panel.querySelector(".bla-tab-chat").textContent = s.chat; panel.querySelector(".bla-tab-apply").textContent = s.apply;
    input.placeholder = s.ph;
    chips.innerHTML = "";
    s.chips.forEach(function(c, i){ var b = el("button","bla-chip"); b.type="button"; b.textContent = c; b.addEventListener("click", function(){ if (i === 3) tab("apply"); else send(c); }); chips.appendChild(b); });
    panel.querySelector(".bla-a-title").textContent = s.apply; panel.querySelector(".bla-a-sub").textContent = "Bella Lunta Krk & Soldi";
    ["name","org","email","phone","interest","ticket","country","message","consent"].forEach(function(k){ var n = panel.querySelector('[data-l="'+k+'"]'); if (n) n.textContent = s[k]; });
    var fill = function(sel, arr){ var cur = sel.value; sel.innerHTML = arr.map(function(x){ return "<option>"+esc(x)+"</option>"; }).join(""); if (cur) sel.value = cur; };
    fill(form.elements.interest, s.tracks); fill(form.elements.ticket, s.tickets);
    form.querySelector(".bla-submit[type=submit]").textContent = s.sendApply;
    panel.querySelector(".bla-callme").textContent = s.callMe;
    panel.querySelector('.bla-mode [data-mode=apply]').textContent = s.sendApply.replace(/^/, "");
    panel.querySelector('.bla-mode [data-mode=callback]').textContent = s.callMe.replace("📞 ", "");
    panel.querySelector(".bla-voice").title = rtc ? s.voiceEnd : s.voiceStart;
    document.querySelectorAll("[data-bella-ai-open]").forEach(function(c){ if (!c.dataset.blaFixed) c.innerHTML = "♥ " + esc(s.cta); });
    var ph = panel.querySelector(".bla-phone");
    var cl = panel.querySelector(".bla-call-line");
    if (CFG.croatiaPhone) {
      var tel = "tel:" + CFG.croatiaPhone.replace(/[^\d+]/g, "");
      var hr = lang === "hr" || lang === "bs";
      var label = hr ? "Nazovite " + CFG.croatiaPhone + " — 24/7 višejezični concierge za investitore i goste"
                     : "Call " + CFG.croatiaPhone + " — 24/7 Multilingual Investor & Guest Concierge";
      ph.hidden = false; ph.href = tel; ph.textContent = "☎ " + label;
      if (cl) { cl.hidden = false; cl.href = tel; cl.innerHTML = "☎ <b>" + esc(CFG.croatiaPhone) + "</b><small>" + esc(hr ? "24/7 višejezični concierge za investitore i goste" : "24/7 Multilingual Investor & Guest Concierge") + "</small>"; }
    } else { ph.hidden = true; if (cl) cl.hidden = true; }
  }

  /* ---------- chat ---------- */
  function send(text){
    text = String(text || "").trim(); if (!text) return;
    input.value = ""; addMsg("user", text); history.push({ role:"user", content:text });
    var pending = addMsg("bot", "…");
    var done = function(reply){ pending.textContent = reply; history.push({ role:"assistant", content:reply }); msgs.scrollTop = msgs.scrollHeight; speak(reply); };
    post("/api/chat", { message:text, history: history.slice(-12), session_id: sessionId, language: lang }, 45000)
      .then(function(d){ if (d && d.session_id) sessionId = d.session_id; if (d && d.reply) done(d.reply); else done(fallbackAnswer(text)); })
      .catch(function(){ done(fallbackAnswer(text)); });
  }

  /* ---------- speech (Web Speech API) ---------- */
  function SR(){ return window.SpeechRecognition || window.webkitSpeechRecognition; }
  function speak(text){
    if (muted || rtc || !("speechSynthesis" in window) || !voiceOut) return;
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(text); u.lang = speechCode(lang);
      var vs = speechSynthesis.getVoices() || []; var v = vs.filter(function(x){ return x.lang && x.lang.toLowerCase().indexOf(speechCode(lang).toLowerCase()) === 0; })[0] || vs.filter(function(x){ return x.lang && x.lang.toLowerCase().indexOf(lang) === 0; })[0];
      if (v) u.voice = v; speechSynthesis.speak(u); } catch(e){}
  }
  var voiceOut = false;
  function toggleDictation(){
    if (listening) { stopDictation(); return; }
    var R = SR(); if (!R) return;
    recog = new R(); recog.lang = speechCode(lang); recog.interimResults = false; recog.maxAlternatives = 1;
    recog.onresult = function(e){ var tx = e.results[0][0].transcript; voiceOut = true; send(tx); };
    recog.onend = function(){ listening = false; micBtn.classList.remove("on"); setStatus(""); };
    recog.onerror = function(){ listening = false; micBtn.classList.remove("on"); setStatus(""); };
    try { recog.start(); listening = true; micBtn.classList.add("on"); setStatus(t().listen); } catch(e){}
  }
  function stopDictation(){ if (recog && listening) { try { recog.stop(); } catch(e){} } listening = false; if (micBtn) micBtn.classList.remove("on"); }

  /* ---------- live browser voice: OpenAI Realtime over WebRTC, fallback Web Speech ---------- */
  var rtc = null, rtcStream = null, remoteAudio = null;
  function startVoice(){
    voiceOut = true;
    if (!apiBase() || !navigator.mediaDevices || !window.RTCPeerConnection) return fallbackVoice();
    setStatus("…");
    post("/api/voice-session", { language: lang }, 20000).then(function(d){
      if (!d || !d.client_secret) throw new Error("no token");
      return navigator.mediaDevices.getUserMedia({ audio:true }).then(function(stream){
        rtcStream = stream;
        var pc = new RTCPeerConnection(); rtc = pc;
        remoteAudio = remoteAudio || document.body.appendChild(el("audio")); remoteAudio.autoplay = true; remoteAudio.muted = muted;
        pc.ontrack = function(e){ remoteAudio.srcObject = e.streams[0]; };
        stream.getTracks().forEach(function(tr){ pc.addTrack(tr, stream); });
        var dc = pc.createDataChannel("oai-events");
        dc.onmessage = function(ev){ try { var m = JSON.parse(ev.data);
          if (m.type === "response.output_audio_transcript.done" || m.type === "response.audio_transcript.done") { if (m.transcript) addMsg("bot", m.transcript); }
          else if (m.type === "conversation.item.input_audio_transcription.completed") { if (m.transcript) addMsg("user", m.transcript); }
        } catch(e){} };
        dc.onopen = function(){ try { dc.send(JSON.stringify({ type:"session.update", session:{ type:"realtime", audio:{ input:{ transcription:{ model:"whisper-1" } } } } })); } catch(e){} };
        return pc.createOffer().then(function(offer){ return pc.setLocalDescription(offer).then(function(){ return offer; }); })
          .then(function(offer){ return fetch(d.webrtc_url || "https://api.openai.com/v1/realtime/calls", { method:"POST", body: offer.sdp, headers:{ Authorization:"Bearer " + d.client_secret, "Content-Type":"application/sdp" } }); })
          .then(function(r){ if (!r.ok) throw new Error("sdp " + r.status); return r.text(); })
          .then(function(answer){ return pc.setRemoteDescription({ type:"answer", sdp: answer }); })
          .then(function(){ setStatus("🎙 " + t().voiceStart.replace("🎙 ", "") + " — " + speechCode(lang)); panel.querySelector(".bla-voice").classList.add("on"); panel.querySelector(".bla-voice").textContent = "⏹"; });
      });
    }).catch(function(){ stopVoice(true); fallbackVoice(); });
  }
  function stopVoice(silent){
    if (rtc) { try { rtc.close(); } catch(e){} rtc = null; }
    if (rtcStream) { rtcStream.getTracks().forEach(function(tr){ tr.stop(); }); rtcStream = null; }
    var vb = panel.querySelector(".bla-voice"); vb.classList.remove("on"); vb.textContent = "🎙";
    if (!silent) setStatus("");
  }
  function fallbackVoice(){
    if (!SR()) { setStatus("Voice not supported in this browser — please type or request a callback."); tab("apply"); return; }
    toggleDictation();
  }

  /* ---------- leads & callbacks ---------- */
  function e164(p){ p = String(p || "").replace(/[^\d+]/g, ""); if (p.indexOf("00") === 0) p = "+" + p.slice(2); if (p && p[0] !== "+") { if (p[0] === "0") p = "+385" + p.slice(1); else p = "+" + p; } return p; }
  function formData(){ var f = form.elements; return { name:f.name.value.trim(), org:f.org.value.trim(), email:f.email.value.trim(), phone:f.phone.value.trim(), interest:f.interest.value + (f.ticket.value && f.ticket.selectedIndex > 0 ? " | " + f.ticket.value : ""), ticket:f.ticket.value, country:f.country.value.trim(), message:f.message.value.trim(), language:lang, consent:f.consent.checked, website:f.website.value }; }
  function result(html){ panel.querySelector(".bla-result").innerHTML = html; }
  function mailLink(){ var to = CFG.fallbackEmail || CFG.contactEmail; return '<a href="mailto:'+esc(to)+'">'+esc(to)+'</a>'; }
  function submitLead(kind){
    var d = formData(), res = panel.querySelector(".bla-result");
    if (d.website) return;
    if (!d.name) { form.elements.name.reportValidity(); form.elements.name.focus(); return; }
    if (!d.consent) { form.elements.consent.reportValidity(); return; }
    if (kind === "callback") {
      var ph = e164(d.phone);
      if (!/^\+\d{8,15}$/.test(ph)) { result("⚠ " + esc(t().phone)); form.elements.phone.focus(); return; }
      d.phone = ph;
    } else if (!d.email && !d.phone) { result("⚠ " + esc(t().email) + " / " + esc(t().phone)); return; }
    d.source = kind === "callback" ? "ai-concierge-callback" : "ai-concierge-apply"; d.submitted_at = new Date().toISOString();
    queue("bl-ai-leads", d); res.textContent = "…";
    var leadP = post("/api/lead", d, 20000).then(function(){ return true; }, function(){ return false; });
    if (kind === "callback") {
      post("/api/callback", { phone:d.phone, name:d.name, org:d.org, language:lang, interest:d.interest }, 30000).then(function(r){
        result("📞 " + esc((r && (r.message || r.status)) ? (r.status === "dialing" || r.dialing ? t().cbOk : (r.message || t().thanks)) : t().cbOk));
      }).catch(function(){ leadP.then(function(ok){ result(esc(t().thanks) + (ok ? "" : " " + esc(t().offline) + " " + mailLink())); }); });
    } else {
      leadP.then(function(ok){ result("✔ " + esc(t().thanks) + (ok ? "" : "<br>" + esc(t().offline) + " " + mailLink())); if (ok) form.reset(); });
    }
  }

  /* ---------- existing Investor & partner inquiry form ---------- */
  function wireInquiry(){
    document.addEventListener("bl:submitted", function(e){
      var d = e.detail || {};
      var lead = { name:d.name || "", org:d.organisation || d.org || "", email:d.email || "", phone:d.phone || "", interest:(d.interest || "") + (d.amount && d.amount !== "Not applicable" ? " | " + d.amount : ""),
        country:d.country || "", message:d.message || "", language:d.lang || lang, source:"investor-inquiry-form", submitted_at:d.submitted_at || new Date().toISOString(), id:d.id || "" };
      queue("bl-ai-leads", lead);
      post("/api/lead", lead, 20000).catch(function(){});
    }, true); /* capture: site.js dispatches bl:submitted without bubbling */
  }

  function init(){
    lang = detectLang();
    build(); applyStrings(); langSel.value = lang; wireInquiry();
    fetch(BASE + "assets/live-config.json", { cache:"no-cache" }).then(function(r){ return r.json(); }).then(function(c){
      CFG = Object.assign(CFG, c || {}); if (CFG.voiceEnabled === false) { panel.querySelector(".bla-voice").hidden = true; micBtn.hidden = true; }
      applyStrings();
    }).catch(function(){});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  window.BellaAI = { open: function(w){ toggle(true, w); }, close: function(){ toggle(false); }, getConfig: function(){ return CFG; } };
})();
