/**
 * Articles we write. Each new one is published by itself after the site is updated.
 * Editing one here doesn't change it once it is out: use the admin for that.
 */
export type PreparedArticle = {
  slug: string;
  /** News unless it says otherwise. */
  type?: "NEWS" | "ANALYSIS";
  title: string;
  subtitle: string;
  category: string;
  publishAt: string;
  cover: string;
  tags: string[];
  /** Team addresses of the match it is about, if any. */
  match?: { home: string; away: string };
  body: string;
};

const source = (...links: [string, string][]) =>
  `\n\n*Source${links.length > 1 ? "s" : ""}: ${links.map(([name, url]) => `[${name}](${url})`).join(", ")}*`;

export const PREPARED_NEWS: PreparedArticle[] = [
  {
    slug: "rafael-benitez-new-ipswich-town-manager",
    title: "Surprise: Rafa Benitez is the new Ipswich coach",
    subtitle: "The man who won the Champions League with Liverpool must now save the last team in the table.",
    category: "Premier League",
    publishAt: "2027-01-02T15:25:00Z",
    cover: "/players/benitez.jpg",
    tags: ["Ipswich Town", "Premier League"],
    body: `Rafael Benitez is back in the Premier League. Ipswich Town announced on Saturday that the 66-year-old Spaniard is their new coach. His contract runs until the summer of 2029.

He takes the place of Gary O'Neil, who lost his job in December after a 4-0 defeat at Brighton.

## A very hard job

Ipswich are last, three points from safety. They had not won any of their last 12 league matches before Saturday, when they visited Arsenal. Benitez planned to watch that match. His first one in charge is at home to Coventry City on Wednesday.

## Who is he?

Benitez won the Champions League with Liverpool in 2005. He has also coached Real Madrid, Newcastle and Everton. Everton was his last job in England, and it ended in January 2022. He had been without a club since Panathinaikos let him go in May.

Many people did not expect this. Ipswich had also talked with Carlos Corberan and looked at England assistant Anthony Barry.${source(["ESPN", "https://www.espn.com/soccer/story/_/id/50944002/ipswich-town-appoint-rafael-benitez-new-manager"], ["Sky Sports", "https://www.skysports.com/football/news/13626924/rafa-benitez-appointed-ipswich-head-coach-on-contract-until-2029-following-gary-oneil-sacking"])}`,
  },
  {
    slug: "alisson-becker-new-liverpool-contract-talks",
    title: "Alisson and Liverpool are talking about a new contract",
    subtitle: "The goalkeeper could leave for free in the summer, but the talks are going well.",
    category: "Rumours",
    publishAt: "2027-01-02T15:24:00Z",
    cover: "/players/alisson.jpg",
    tags: ["Rumours", "Liverpool", "Premier League"],
    body: `Alisson Becker may stay at Liverpool after all. Transfer reporter Fabrizio Romano says the talks about a new contract are "going well" and that there is a good chance of a deal early this year. Liverpool have not announced anything yet.

The Brazilian goalkeeper is 34. His contract ends this summer, so without a new one he could leave for free.

## Who else wants him?

Romano says Juventus tried to sign him last summer. Inter Milan have been linked too, but Romano says they are not talking to him and like Gianluigi Donnarumma of Manchester City more. Clubs in Saudi Arabia have also shown interest.

If Alisson leaves one day, Liverpool already have Giorgi Mamardashvili, the goalkeeper of Georgia.${source(["Football365", "https://www.football365.com/news/romano-predicts-liverpool-here-we-go-soon-bid-launched-second-deal-midfielder-wants-move"], ["CaughtOffside", "https://www.caughtoffside.com/2027/01/02/liverpool-could-agree-new-alisson-becker-contract-soon-romano/"])}`,
  },
  {
    slug: "mourinho-no-january-signings-real-madrid-endrick-vinicius",
    title: "Mourinho: Real Madrid will not buy anyone in January",
    subtitle: "He has lost several players to injury, but he will not ask the club for new ones.",
    category: "La Liga",
    publishAt: "2027-01-02T11:25:00Z",
    cover: "/players/mourinho.jpg",
    tags: ["Real Madrid", "La Liga"],
    body: `Real Madrid have many injured players, but Jose Mourinho does not want new ones. "I will not ask the club for anything," the coach said on Saturday, one day before the home match with Getafe. He is happy with the group he has.

He also said Vinicius Junior will stay this month. Arsenal had been linked with the winger.

## Who is out?

- **Endrick** will be away for a long time after breaking his foot. Mourinho said the young striker is very sad, and that he was never going to leave in January.
- **Thibaut Courtois** has a sprained ankle. Andriy Lunin will play in goal, and Mourinho trusts him fully.
- **Trent Alexander-Arnold** needs about three more weeks.
- **Rodrygo** is training but will miss the next three matches.

## A chance for a young player

Jorge Cestero moves up from the second team. He takes the place of Thiago Pitarch, who has left for another Spanish club.

Real are second, eight points behind Barcelona.${source(["Goal", "https://www.goal.com/en-za/news/mourinho-real-madrid-player-is-devastated-and-this-is-our-stance-on-the-winter-transfer-window/blt8cf17387e1d19720"], ["Comuniate", "https://www.comuniate.com/en/noticias/40060/mourinho-on-militao-rudiger-courtois-lunin-trent-rodrygo-vinicius-mbappe"])}`,
  },
  {
    slug: "garnacho-roma-chelsea-aston-villa-loan-talks",
    title: "Garnacho wants to leave Villa, and Roma are waiting",
    subtitle: "Chelsea and Roma are talking about a loan. The money is still a problem.",
    category: "Rumours",
    publishAt: "2027-01-02T07:24:00Z",
    cover: "/players/chelsea-roma.jpg",
    tags: ["Rumours", "Chelsea", "AS Roma"],
    body: `Alejandro Garnacho could move to Rome this month. Transfer reporter Fabrizio Romano says Roma have started talks with Chelsea about the 22-year-old winger. Nothing is agreed, and no club has announced a move.

## It went wrong at Villa

Garnacho belongs to Chelsea but is on loan at Aston Villa. He played only seven times there, always as a substitute, and has not played since 31 October. Villa coach Unai Emery said after Christmas: "It's clear he wants to leave."

## What do Chelsea want?

Here the reports do not agree:

- Corriere dello Sport says Chelsea want Roma to pay almost 50 million euros if they qualify for a European cup this season.
- Sports Mole says the payment would depend on how many matches he plays.

Roma would like to borrow him first and decide later if they buy him. Before that, his loan at Villa must end early.${source(["Flashscore", "https://www.flashscore.com/news/soccer-premier-league-roma-open-talks-with-chelsea-over-garnacho-as-aston-villa-loan-nears-end/xd2pv5Rb/"], ["SoccerNews", "https://www.soccernews.com/chelsea-alejandro-garnacho-roma-loan-european-qualification/411034/"])}`,
  },
  {
    slug: "bukayo-saka-close-return-arsenal-ipswich",
    title: "Saka could be back for Arsenal today",
    subtitle: "He has been out for more than two months, but Mikel Arteta says the injury is gone.",
    category: "Injuries",
    publishAt: "2027-01-02T03:23:00Z",
    cover: "/players/saka.jpg",
    tags: ["Injuries", "Arsenal", "Premier League"],
    body: `Bukayo Saka may play for Arsenal again on Saturday. Coach Mikel Arteta said the winger is "very close" and that his injury is healed. Arsenal play Ipswich Town at home at 15:00 UTC.

Saka hurt his thigh in the Champions League match at Bayern Munich in October. He has not played since then. In the last few days he trained with the team again, and Arteta said he looks sharp and confident.

It is not certain yet. Arteta wanted to see him finish two more training sessions first.

## Rice is tired

Arteta also explained why he took Declan Rice off near the end at Fulham on Wednesday. Rice was finding it hard to finish the match. Arteta said he wants to play every minute and is a very important player.

Arsenal are six points clear at the top. Ipswich are last.${source(["Sky Sports", "https://www.skysports.com/football/news/13628882/bukayo-saka-arsenal-boss-mikel-arteta-reveals-england-forward-could-return-from-injury-against-ipswich-on-saturday"], ["Arseblog News", "https://arseblog.news/2027/01/arteta-ipswich-presser-dec-2026/"])}`,
  },
  {
    slug: "van-dijk-doubt-kerkez-ill-liverpool-coventry",
    title: "Liverpool: Van Dijk still not ready, Kerkez was ill",
    subtitle: "Coach Andoni Iraola has several problems before the match with Coventry.",
    category: "Injuries",
    publishAt: "2027-01-02T03:22:00Z",
    cover: "/players/kerkez-van-dijk.jpg",
    tags: ["Injuries", "Liverpool", "Premier League"],
    body: `Virgil van Dijk will probably miss Liverpool's home match against Coventry City on Saturday. The captain has a knee problem and is not training fully with the team. Coach Andoni Iraola said it is "very difficult" for him to play.

## The other players

- **Bradley Barcola** left the pitch with pain at Aston Villa. He told the coach it was only a strong cramp, so it does not look serious.
- **Milos Kerkez** was at home with a temperature.
- **Victor Munoz** was ill too.
- **Cody Gakpo** has a chance to play, but Iraola could not promise it.

Liverpool won 5-2 at Villa on Wednesday. Coventry are 17th and have not won any of their last five matches.${source(["ESPN", "https://www.espn.com/soccer/story/_/id/50937712/federico-chiesa-liverpool-leave"], ["The False 9", "https://thefalse9.com/2027/01/liverpool-news-today-2-january-2027.html"])}`,
  },
  {
    slug: "kenan-yildiz-arsenal-psg-juventus-100-million",
    title: "Arsenal join the race for Yildiz, but he likes PSG more",
    subtitle: "Juventus want at least 100 million euros, Italian newspapers say.",
    category: "Rumours",
    publishAt: "2027-01-01T23:23:00Z",
    cover: "/players/juventus-psg.jpg",
    tags: ["Rumours", "Juventus", "Arsenal"],
    body: `Kenan Yildiz now has two big clubs after him. La Gazzetta dello Sport reports that Arsenal are back in the race with Paris Saint-Germain for the Juventus forward. It also says PSG are in front.

The German site Fussballtransfers goes further. It reports that the 21-year-old has said no to Arsenal because he wants to work with PSG coach Luis Enrique. None of the three clubs has confirmed this.

## The price

Juventus boss Giovanni Carnevali said talks cannot start below 100 million euros. Italian media do not agree on what PSG will pay: some speak of 70 to 80 million, and Juventus would not accept that.

## Why now?

PSG need a winger. Khvicha Kvaratskhelia and Desire Doue both have serious knee injuries. Arsenal looked at Antonio Nusa first, but Leipzig do not want to sell him.

Yildiz has played little this season after breaking his foot. His contract in Turin runs until 2030.${source(["Goal", "https://www.goal.com/en-za/news/arsenal-snubbed-kenan-yildiz-reportedly-has-a-clear-favourite-in-eur100m-race/blt601d0732790b2b1f"], ["Archysport", "https://www.archysport.com/2026/12/italian-outlets-report-psg-arsenal-talks-juventuss-kenan-yildiz/"])}`,
  },
  {
    slug: "david-raya-max-dowman-lamine-yamal-level",
    title: "Raya hopes Dowman can become as good as Yamal",
    subtitle: "Arsenal's goalkeeper knows both teenagers well, and he wants no pressure on Dowman.",
    category: "Premier League",
    publishAt: "2027-01-01T23:22:00Z",
    cover: "/players/dowman.jpg",
    tags: ["Arsenal", "Premier League"],
    body: `David Raya plays with two of the best teenagers in football. Max Dowman is his teammate at Arsenal, and Lamine Yamal is his teammate in the Spain team. Raya told The Sun that he hopes Dowman can reach Yamal's level one day.

He was careful, too. He does not want to put pressure on the young Englishman.

Raya also thinks Yamal does not fully understand how special his career is. He won the European Championship at 16 and the World Cup at 19.

## Dowman's big week

Dowman turned 17 on Thursday and signed his first professional contract with Arsenal the same day. He has played 24 matches for the first team and scored three goals. He said he is excited and thankful for the past year.

One funny detail from Goal: he cannot use the first-team dressing room at training until he is 18.${source(["Goal", "https://www.goal.com/en/news/raya-yamal-doesn-t-realise-what-he-s-achieving-and-we-hope-arsenal-player-can-reach-his-level/blt675133b47bc08dd9"])}`,
  },
  {
    slug: "lamine-yamal-can-start-barcelona-espanyol-flick",
    title: "Yamal is ready: he can start against Espanyol",
    subtitle: "Coach Hansi Flick gave Barcelona fans the good news one day before the derby.",
    category: "La Liga",
    publishAt: "2027-01-01T19:23:00Z",
    cover: "/players/yamal.jpg",
    tags: ["Barcelona", "La Liga"],
    body: `Lamine Yamal is fit again. Barcelona coach Hansi Flick said on Friday that the 19-year-old can start in Saturday's derby at Espanyol. He does not know yet how many minutes Yamal will play.

Yamal hurt his right hamstring against Atletico Madrid on 2 December. He has missed four matches since then.

## No New Year's party

Barcelona trained on New Year's Day, and the players had to go to bed early the night before. Flick said a normal routine is better for the team. He also said that playing Espanyol is never easy.

## Who is missing?

- **Gerard Martin** is suspended after his red card against Real Sociedad.
- **Frenkie de Jong**, **Andreas Christensen** and **Roony Bardghji** are out.

Barcelona lead La Liga by eight points. Real Madrid play Getafe at home on Sunday.${source(["ESPN", "https://www.espn.com/soccer/story/_/id/50938487/flick-confirms-lamine-yamal-fit-barcelona-espanyol-derby"])}`,
  },
  {
    slug: "pogba-keane-neville-criticism-manchester-united-pochettino",
    title: "Pogba asks United legends to stop hurting the players",
    subtitle: "Coach Mauricio Pochettino does not fully agree with him.",
    category: "Premier League",
    publishAt: "2027-01-01T15:25:00Z",
    cover: "/players/pogba.jpg",
    tags: ["Manchester United", "Premier League"],
    body: `Paul Pogba wants Manchester United's old stars to be kinder to the team. Gary Neville, Roy Keane and Wayne Rooney now work in the media, and they have been very critical this season. United were last in the table on Christmas Day.

Pogba talked about it at a sports event in Dubai. He played for United himself until 2022. He said the players see these men as legends, so their hard words hurt a lot. "It killed us," he said about his own time at the club.

## Pochettino's answer

United's coach thanked Pogba for his support. But he said his players must accept criticism from former players when they do not play well, and then move on.

## New players must fit the future

Pochettino also spoke about January. He does not want signings who only help for a few months. New players must be good for the team today and for the next years too.${source(["ESPN", "https://www.espn.com/soccer/story/_/id/50937693/manchester-united-criticism-club-ex-stars-pochettino"])}`,
  },
  {
    slug: "wesley-fofana-stays-chelsea-xabi-alonso-apology",
    title: "Fofana says sorry and stays at Chelsea",
    subtitle: "Coach Xabi Alonso says the defender will not leave in January.",
    category: "Premier League",
    publishAt: "2027-01-01T15:24:00Z",
    cover: "/players/chelsea.jpg",
    tags: ["Chelsea", "Premier League"],
    body: `Wesley Fofana will stay at Chelsea. Coach Xabi Alonso was asked if the defender could leave in January, and he said it is "not in the plans".

## What happened?

In November Fofana gave an interview without the club's permission. In it he seemed to joke about his missed penalty, the one that put Chelsea out of the Carabao Cup against Liverpool. Fans were angry and booed him in two matches.

On Monday he said sorry. He explained that his message was wrong, but that he never wanted to disrespect the club, the fans or his teammates.

## What is next?

Alonso called the apology a very important step. He says Chelsea need Fofana and that his time to play will come. The 26-year-old was on the bench for the 4-0 win at Ipswich but did not play.${source(["ESPN", "https://www.espn.com/soccer/story/_/id/50937581/wesley-fofana-xabi-alonso-chelsea-apology"], ["Goal", "https://www.goal.com/en-gb/news/wesley-fofana-chelsea-exit-xabi-alonso-apology/blt65fba4972f713e36"])}`,
  },
  {
    slug: "rio-ngumoha-bayern-munich-liverpool-contact",
    title: "Bayern tell Liverpool they want Rio Ngumoha",
    subtitle: "The winger is 18. He may still choose to sign a new contract at Liverpool.",
    category: "Rumours",
    publishAt: "2027-01-01T11:26:00Z",
    cover: "/players/ngumoha.jpg",
    tags: ["Rumours", "Liverpool", "Bayern Munich"],
    body: `Bayern Munich have told Liverpool that they want to sign Rio Ngumoha. German journalist Florian Plettenberg reports that the clubs are in direct contact, and that Bayern would like the winger this month or in the summer. Neither club has confirmed it.

## Is it close?

No. Plettenberg also says there is no agreement between the player and Bayern. Ngumoha, 18, has been talking with Liverpool about a new contract for a few months. If he signs it, the move is off, and Plettenberg thinks this is the most likely ending.

ESPN says his contract at Liverpool has 18 months left.

## Bayern have another name

Bayern are also looking at Marcus Rashford. The report says Manchester United would only listen to a very good offer and do not want to loan him out.${source(["ESPN", "https://www.espn.com/soccer/story/_/id/50936180/transfer-rumors-news-barcelona-manchester-united-pavlidis"], ["Football365", "https://www.football365.com/news/rio-ngumoha-deal-on-bayern-munich-take-official-step-sign-liverpool-star"])}`,
  },
  {
    slug: "pochettino-manchester-united-january-signings-new-energy",
    title: "Pochettino: Man United still need new players",
    subtitle: "Two wins in a row have not changed his plan for January.",
    category: "Premier League",
    publishAt: "2027-01-01T11:25:00Z",
    cover: "/players/pochettino.jpg",
    tags: ["Manchester United", "Premier League"],
    body: `Manchester United have left the bottom three, but coach Mauricio Pochettino still wants new players this month. He says the club is working hard on it. He wants a better balance in the team and "new energy".

## A better end to a bad year

United were last in the table on Christmas Day. Then they beat Nottingham Forest 2-0 and Sunderland 2-0. They are now 15th, four points above the bottom three. It was the first time this season that they won two matches in a row, and their first two league matches without conceding a goal.

Before that, Pochettino had lost five of his first six league matches.

## A hard January

United visit third-placed Brighton on Saturday. After that they meet Newcastle, Aston Villa and Liverpool in the league, Chelsea in the FA Cup, and Bayern Munich and Villarreal in the Champions League.${source(["Jamaica Observer", "https://jamaicaobserver.com/2027/01/01/man-utd-must-still-strengthen-january-warns-pochettino"])}`,
  },
  {
    slug: "haaland-gives-beckham-manchester-city-shirt",
    title: "Haaland gave Beckham a Man City shirt",
    subtitle: "The Manchester United legend was not very happy with his present.",
    category: "Premier League",
    publishAt: "2027-01-01T07:24:00Z",
    cover: "/players/haaland.jpg",
    tags: ["Manchester City", "Premier League"],
    body: `Erling Haaland met David Beckham and gave him a Manchester City shirt. Beckham played for Manchester United, City's big rivals, so it was not the perfect present. Haaland said that Beckham does not like City.

The two were filming together and swapped gifts. Beckham gave Haaland a jar of his own honey. Haaland called him a really good guy.

## A day in Haaland's life

Haaland told the story in a video on his YouTube channel on New Year's Eve. It shows what he does on a normal day off. He says he started the channel to show who he really is, because as a boy he wanted to know how footballers live.

## A big year

Haaland scored 24 Premier League goals in 2026, more than anyone else. He also played at the World Cup with Norway and called it probably the highlight of his life.${source(["ESPN", "https://www.espn.com/soccer/story/_/id/50929948/erling-haaland-david-beckham-man-city"])}`,
  },
  {
    slug: "maguire-penalty-arsenal-manchester-united-wrong-panel",
    title: "Man United's penalty at Arsenal was a mistake, panel says",
    subtitle: "All five experts say Harry Maguire should not have got it.",
    category: "Premier League",
    publishAt: "2027-01-01T07:23:00Z",
    cover: "/players/maguire.jpg",
    tags: ["Manchester United", "Arsenal", "Premier League"],
    body: `Manchester United should not have had a penalty in their 3-2 defeat at Arsenal on 2 December. That is the decision of the Premier League's panel, which looks at big referee calls after the matches.

Referee Jarred Gillett gave the penalty because Gabriel held Harry Maguire just before half-time. Bruno Fernandes scored. The panel says there was some contact, but not enough to make Maguire fall the way he did.

## Why did VAR not step in?

The video referee can only change a clear mistake. Four of the five experts said this one was not clear enough, so VAR was right to leave it.

## Another mistake

The panel also looked at Aston Villa's 2-0 win at Chelsea on 21 December. It says Villa's Joao Gomes should not have been sent off with a second yellow card, and by three votes to two that VAR should have helped the referee.

The results do not change.${source(["ESPN", "https://www.espn.com/soccer/story/_/id/50928275/man-united-harry-maguire-arsenal-penalty"], ["Yahoo Sports", "https://sports.yahoo.com/soccer/articles/maguire-penalty-award-arsenal-incorrect-100218022.html"])}`,
  },
  {
    slug: "rayan-ait-nouri-manchester-city-january-exit",
    title: "Man City are ready to let Ait-Nouri go",
    subtitle: "Juventus, Roma and Atletico Madrid all like the left-back, Sky Sports reports.",
    category: "Rumours",
    publishAt: "2027-01-01T03:25:00Z",
    cover: "/players/ait-nouri.jpg",
    tags: ["Rumours", "Manchester City", "Juventus"],
    body: `Rayan Ait-Nouri could leave Manchester City this month. Sky Sports reports that the club is open to it. City would rather sell him, but a loan is also possible. No club has confirmed anything.

## Who wants him?

Sky Sports names three clubs: Juventus, Roma and Atletico Madrid. Juventus need a left-back because Juan Cabal is injured, and they would prefer a loan.

## Why he may go

The 25-year-old from Algeria joined City from Wolves in the summer of 2025. This season coach Enzo Maresca has hardly used him: he has five appearances and none of them in the Premier League. His contract runs until 2030, so City do not have to hurry.

The transfer window in England is open from today until 1 February.${source(["Yahoo Sports", "https://sports.yahoo.com/soccer/articles/sky-sports-man-city-ready-175000841.html"], ["AfricaSoccer", "https://africasoccer.com/manchester-city-open-to-selling-rayan-ait-nouri-in-january-transfer-window/"])}`,
  },
  {
    slug: "maxi-araujo-nottingham-forest-sporting-talks",
    title: "Forest want Maxi Araujo, a player Man United also like",
    subtitle: "The Telegraph reports talks with Sporting over a 40 million pound deal.",
    category: "Rumours",
    publishAt: "2027-01-01T03:24:00Z",
    cover: "/players/forest-sporting.jpg",
    tags: ["Rumours", "Nottingham Forest", "Manchester United"],
    body: `Nottingham Forest are trying to sign Maxi Araujo from Sporting in Lisbon. The Telegraph reports talks over a deal worth about 40 million pounds. Neither club has confirmed it.

Araujo is 26 and plays for Uruguay. He plays on the left side, and Goal says Forest coach Oliver Glasner wants a left wing-back. Goal puts his release clause at 67 million pounds, but Sporting could accept less.

## What about Man United?

Araujo was on United's list too. Goal reports that they now want to wait until the summer, because Patrick Dorgu is playing well on that side. In January they will look first for a striker and a centre-back.${source(["Goal", "https://www.goal.com/en/news/man-utd-maxi-araujo-nottingham-forest-mauricio-pochettino/blt7bc803b11ddc1ef3"], ["The False 9", "https://thefalse9.com/2026/12/transfer-news-today-1-january-2027.html"])}`,
  },
  {
    slug: "lukaku-celta-vigo-fenerbahce-january-talks",
    title: "Lukaku says yes to Celta, reports say",
    subtitle: "The Belgian striker would take less money to play in La Liga. Fenerbahce still have to agree.",
    category: "Rumours",
    publishAt: "2026-12-31T23:27:00Z",
    cover: "/players/lukaku.jpg",
    tags: ["Rumours", "Celta Vigo", "La Liga"],
    body: `Romelu Lukaku could be playing in Spain soon. Belgian journalist Sacha Tavolieri says the 33-year-old striker has agreed to join Celta Vigo and will accept a lower salary. No club has confirmed the move.

## What is still missing

Celta must now find a deal with Fenerbahce. Reports do not agree on how it would work:

- Turkish journalist Yagiz Sabuncuoglu speaks of a loan until the end of the season.
- Goal says Fenerbahce could also end his contract early.

Money was the main problem. Goal puts his salary at 9 million euros a year, and Celta first said no because of it.

## Why Celta want him

Celta need goals. They are near the bottom of La Liga, and their striker Borja Iglesias has physical problems. Lukaku moved from Napoli to Fenerbahce in the summer but has scored very little there.${source(["Goal", "https://www.goal.com/en/news/new-development-in-talks-lukaku-one-step-away-from-la-liga/blt0ab30bce0939f9dc"], ["AfricaSoccer", "https://africasoccer.com/romelu-lukaku-agrees-to-celta-vigo-move-as-fenerbahce-loan-talks-begin/"])}`,
  },
  {
    slug: "phil-foden-bayern-munich-manchester-city-january",
    title: "Could Phil Foden leave Man City for Bayern?",
    subtitle: "He has not started a league match since November, and his old captain is the coach in Munich.",
    category: "Rumours",
    publishAt: "2026-12-31T23:26:00Z",
    cover: "/players/foden.jpg",
    tags: ["Rumours", "Manchester City", "Bayern Munich"],
    body: `Phil Foden is being linked with Bayern Munich. This is a rumour: neither club has confirmed any talks.

Foden, 26, last started a Premier League match on 21 November. He stayed on the bench for the whole of Tuesday's 0-0 draw at Everton. Coach Enzo Maresca says Foden is working well and will get his chance.

## Why Bayern?

Bayern's coach is Vincent Kompany, who was Foden's captain at City. In December the German site Absolut Bayern reported that Foden had been offered to the club and that Kompany likes the idea.

## Reports disagree

- Absolut Bayern itself thinks a move is unlikely, because Bayern first want a left winger and a second striker.
- On talkSPORT, Alex Crook said Kompany might take him, but Sam Matterface said Foden is not going to leave.

Foden's contract with City runs until 2030.${source(["Goal", "https://www.goal.com/en/news/kompany-bayern-munich-phil-foden-man-city-star-struggles-continue-/blt4a80e682a1664ac8"], ["Yahoo Sports", "https://sports.yahoo.com/soccer/articles/manchester-city-star-offered-bayern-145600681.html"])}`,
  },
  {
    slug: "jj-gabriel-real-madrid-manchester-united-deal-agreed",
    title: "Real Madrid sign JJ Gabriel from Manchester United",
    subtitle: "The clubs have agreed a deal for the 16-year-old. He starts in Real's youth academy.",
    category: "Transfers",
    publishAt: "2026-12-31T19:24:00Z",
    cover: "/players/jj-gabriel.jpg",
    tags: ["Transfers", "Real Madrid", "Manchester United"],
    body: `Real Madrid and Manchester United have agreed a deal for JJ Gabriel. Both clubs confirmed it on New Year's Eve. The 16-year-old will join Real's youth academy, and ESPN says he officially becomes their player on 1 January.

## What we know about the deal

- **The fee:** ESPN and Sky Sports call it significant, but nobody has given the number.
- **A future sale:** United will get part of the money if Real sell him later.
- **The contract:** Sky Sports understands it is for three years, the longest allowed at his age.

## Why he left

Gabriel was United's young player of the year last season. He had not been back at the club since September, after a disagreement about his place in the first team. ESPN reports that Barcelona and Paris Saint-Germain were interested too.

Gabriel said it is an honour to play for Real Madrid. United wished him well.${source(["ESPN", "https://www.espn.com/soccer/story/_/id/50929590/jj-gabriel-deal-man-united-real-madrid"], ["Sky Sports", "https://www.skysports.com/transfer/news/13628940/jj-gabriel-transfer-news-real-madrid-agree-deal-with-manchester-united-to-sign-16-year-old-starlet"], ["Real Madrid", "https://www.realmadrid.com/en-US/news/club/announcements/comunicado-oficial-jj-gabriel-31-12-2026"])}`,
  },
  {
    slug: "endrick-broken-foot-surgery-real-madrid",
    title: "Endrick breaks a bone in his foot and needs surgery",
    subtitle: "The Real Madrid forward is expected to miss about four months.",
    category: "Injuries",
    publishAt: "2026-12-31T19:23:00Z",
    cover: "/players/endrick.jpg",
    tags: ["Injuries", "Real Madrid", "La Liga"],
    body: `Endrick has broken a bone in his left foot. It happened in Real Madrid training on Wednesday. The club says he will have surgery in the coming days.

Real did not say how long he will be out. Spanish journalist Arancha Rodriguez reports about four months. Other reports say it could be five.

## A January move is now unlikely

Endrick has hardly played this season under Jose Mourinho and wanted to leave this winter. Goal reports that AC Milan offered at least 70 million euros, but Real said no. With the injury, a move in January looks very unlikely.

It was a bad day for Real. On Thursday goalkeeper Thibaut Courtois also hurt his ankle, and he will miss at least three weeks.${source(["ESPN", "https://www.espn.com/soccer/story/_/id/50930698/endrick-surgery-broken-foot-real-madrid"], ["Yahoo Sports", "https://sports.yahoo.com/soccer/articles/confirmed-real-madrid-forward-set-181000051.html"], ["Goal", "https://www.goal.com/en/news/real-madrid-confirm-endrick-injury-surgery-could-keep-him-out-for-four-months-and-change-milan-s-transfer-plans/bltbb3f533cffe0087e"])}`,
  },
  {
    slug: "max-dowman-first-professional-contract-arsenal",
    title: "Max Dowman signs for Arsenal on his 17th birthday",
    subtitle: "It is his first professional contract. He is already the youngest scorer in Premier League history.",
    category: "Premier League",
    publishAt: "2026-12-31T15:24:00Z",
    cover: "/players/dowman.jpg",
    tags: ["Arsenal", "Premier League"],
    body: `Max Dowman turned 17 on Thursday and signed his first professional contract with Arsenal on the same day. The club has confirmed it.

ESPN reports that the contract runs until June 2029, and that Arsenal can make it two years longer.

## A list of records

Dowman has played 24 matches for the first team. He is the youngest player who has:

- scored a goal in the Premier League
- won the Premier League
- played in the Champions League

## A bigger role

Dowman came on late in Wednesday's 2-1 win at Fulham. Before that match, coach Mikel Arteta said the team needs him, and that he plays better when he feels important. Arsenal lead the league and meet Ipswich Town on Saturday.${source(["ESPN", "https://www.espn.com/soccer/story/_/id/50928361/arsenal-max-dowman-contract"])}`,
  },
  {
    slug: "courtois-out-three-weeks-ankle-sprain-real-madrid",
    title: "Courtois is out for at least three weeks",
    subtitle: "Real Madrid confirm a sprained ankle. Andriy Lunin should play in goal.",
    category: "Injuries",
    publishAt: "2026-12-31T15:23:00Z",
    cover: "/players/courtois.jpg",
    tags: ["Injuries", "Real Madrid", "La Liga"],
    body: `Real Madrid have confirmed that Thibaut Courtois sprained his right ankle in training on Thursday. The club did not say when he will be back.

ESPN's sources say he will miss at least three weeks and could return at the end of January. The newspaper AS speaks of three to four weeks.

## Matches he should miss

- **Getafe** in La Liga on 3 January
- **Europa** in the Copa del Rey on 6 January
- **Levante** in La Liga on 9 January
- **Malaga** in La Liga
- **LASK** in the Champions League

Andriy Lunin will probably take his place in all three competitions. It is bad timing for coach Jose Mourinho: Real are eight points behind Barcelona in the league.${source(["ESPN", "https://www.espn.com/soccer/story/_/id/50928365/thibaut-courtois-leaves-real-madrid-training-ankle"], ["Goal", "https://www.goal.com/en/news/old-injury-site-real-madrid-issue-official-statement-after-worrying-courtois-fall/blt156627a79d135e03"])}`,
  },
  {
    slug: "courtois-ankle-injury-real-madrid-training",
    title: "Courtois leaves Real Madrid training with an ankle injury",
    subtitle: "Tests will show if the goalkeeper can play against Getafe on Sunday.",
    category: "Injuries",
    publishAt: "2026-12-31T11:26:00Z",
    cover: "/players/courtois.jpg",
    tags: ["Injuries", "Real Madrid", "La Liga"],
    body: `Thibaut Courtois hurt his right ankle in Real Madrid's open training session on Thursday morning. The goalkeeper landed badly during the warm-up, less than 15 minutes after the start.

He stayed on the ground for about five minutes, the newspaper AS reports. Then he walked off, limping, while the fans applauded. His knee, which gave him problems in the past, is not affected.

## What happens next

Courtois went for medical tests. When we published this, the club had not said how serious the injury is.

Real play Getafe at home on Sunday, 3 January. It is the start of a busy month with matches in La Liga, the Copa del Rey and the Champions League. Andriy Lunin is the second goalkeeper and has replaced Courtois before.${source(["Goal", "https://www.goal.com/en/news/video-sudden-injury-as-courtois-leaves-real-madrid-training-amid-fan-concern/blt83edd02dcd08a99f"], ["Sportingpedia", "https://www.sportingpedia.com/2026/12/31/courtois-leaves-training-injured-as-real-madrid-prepare-for-demanding-january/"])}`,
  },
  {
    slug: "man-united-striker-matanovic-vlahovic-january",
    title: "Man United look for a striker: Matanovic or Vlahovic?",
    subtitle: "Reports from Croatia and Turkey name two possible players. Freiburg want about 80 million euros.",
    category: "Rumours",
    publishAt: "2026-12-31T11:25:00Z",
    cover: "/players/matanovic.jpg",
    tags: ["Rumours", "Manchester United", "Bundesliga"],
    body: `Manchester United are interested in two strikers, according to reports in Croatia and Turkey. No club has confirmed talks. United may need help in attack because Benjamin Sesko is injured.

## Igor Matanovic, Freiburg

The 23-year-old Croatian has 14 goals in 24 matches this season. The newspaper Sportske Novosti says Bayern Munich want him too, and that Freiburg would ask for about 80 million euros. It would be the club's biggest sale ever. His contract runs until 2029.

## Dusan Vlahovic, Besiktas

The website Turkish Football says United have asked about Vlahovic. He left Juventus last summer on a free transfer and has scored 15 goals in 21 matches in Turkey. Tottenham are also said to be watching him.

## Who could go

Goal writes that United would first have to sell Joshua Zirkzee, for around 30 million pounds, before they could make a real offer for Matanovic.${source(["ESPN", "https://www.espn.com/soccer/story/_/id/50927856/transfer-rumors-news-manchester-united-vlahovic-besiktas"], ["Goal", "https://www.goal.com/en-gb/news/manchester-united-bayern-munich-igor-matanovic-67m-bundesliga-striker/bltde549bec63c3bcbb"])}`,
  },
  {
    slug: "simeone-al-hilal-record-offer-atletico-madrid",
    title: "Al-Hilal may offer Simeone the biggest coach salary ever",
    subtitle: "Reports speak of 50 million euros a year. There is no official offer yet.",
    category: "Rumours",
    publishAt: "2026-12-31T07:27:00Z",
    cover: "/players/atletico-al-hilal.jpg",
    tags: ["Rumours", "Atletico Madrid", "La Liga"],
    body: `Saudi club Al-Hilal are preparing a huge offer for Atletico Madrid coach Diego Simeone, according to the Italian newspaper La Repubblica. No talks have started, and neither club has confirmed the story.

## The numbers

The whole package would be worth about 300 million euros. Simeone would earn 50 million a year for four years. Another 100 million would go to Atletico, because his contract runs until June 2027. No football coach has ever earned so much.

## It depends on Inzaghi

Al-Hilal already have a coach, Simone Inzaghi, and they are top of the Saudi league. Napoli and Juventus are said to be interested in him. Only if he leaves would the club need Simeone.

## 15 years in Madrid

Simeone has been at Atletico since December 2011 and has won eight trophies, but none since the league title in 2021. His team are third in La Liga and play at Rayo Vallecano on Saturday.${source(["Goal", "https://www.goal.com/en-gb/news/diego-simeone-atletico-madrid-al-hilal/blt89870a7e33a22c4f"], ["Infobae (in Spanish)", "https://infobae.com/deportes/2026/12/29/la-impactante-oferta-que-podria-sacar-a-simeone-del-atletico-de-madrid-se-convertiria-en-el-entrenador-mejor-pagado-de-la-historia"])}`,
  },
  {
    slug: "lewis-skelly-arteta-form-arsenal-fans",
    title: "Arteta explains why Lewis-Skelly is not playing",
    subtitle: "Arsenal fans sang the defender's name at Fulham. The coach does not expect him to leave in January.",
    category: "Premier League",
    publishAt: "2026-12-31T07:26:00Z",
    cover: "/players/lewis-skelly.jpg",
    tags: ["Arsenal", "Premier League"],
    body: `Myles Lewis-Skelly was not in the Arsenal squad for the third match in a row on Wednesday. During the 2-1 win at Fulham, the fans sang his name.

Coach Mikel Arteta said the reason is form. He also said he loved the song, and that any criticism should go to him.

## Will he leave?

Asked about a move in January, Arteta said no. He rates the player highly and promised that Lewis-Skelly and Cristhian Mosquera will get matches.

Lewis-Skelly started the Champions League final in May. His last start in the league was on 24 October against Everton. Since then Declan Rice, Bruno Guimaraes and Mikel Merino have been picked ahead of him.

Arsenal lead the Premier League by six points. They play Ipswich Town at home on Saturday.${source(["ESPN", "https://www.espn.com/soccer/story/_/id/50924034/mikel-arteta-myles-lewis-skelly-arsenal"])}`,
  },
  {
    slug: "rashford-pochettino-stay-manchester-united-bayern",
    title: "Pochettino wants Rashford to stay at Man United",
    subtitle: "The striker is linked with Bayern Munich, but he is suddenly in great form.",
    category: "Rumours",
    publishAt: "2026-12-31T03:24:00Z",
    cover: "/players/rashford-united.jpg",
    tags: ["Rumours", "Manchester United", "Bayern Munich"],
    body: `Marcus Rashford should stay at Manchester United, coach Mauricio Pochettino says. Reports have linked the 29-year-old with a January move to Bayern Munich. No bid has been reported.

"He's our player," Pochettino said on Wednesday. He added that the club is not thinking about a future without him.

## Goals at the right time

Rashford scored against Sunderland, his second match in a row with a goal, and also set up Bruno Fernandes in the 2-0 win. He has been part of five goals in four matches since he came back from a hip injury. Last season he was on loan at Barcelona.

## United still want to buy

Two wins in four days put United 15th, four points above the relegation places. Pochettino says that changes nothing: the team still needs new players in January. The window opens on Friday, 1 January.${source(["ESPN", "https://www.espn.com/soccer/story/_/id/50923864/man-united-mauricio-pochettino-transfers-sunderland"], ["The False 9", "https://thefalse9.com/2026/12/transfer-news-today-31-december-2026.html"])}`,
  },
  {
    slug: "federico-chiesa-liverpool-aston-villa-goal-future",
    title: "Chiesa scores with his first touch after months on the bench",
    subtitle: "He had played only 10 minutes this season. He may still leave Liverpool in January.",
    category: "Premier League",
    publishAt: "2026-12-31T03:23:00Z",
    cover: "/players/chiesa.jpg",
    tags: ["Liverpool", "Premier League"],
    body: `Federico Chiesa had almost been forgotten at Liverpool. On Wednesday he came on at Aston Villa and scored with his first touch. The goal made it 3-2, and Liverpool went on to win 5-2 after being two goals down.

It was only his third match this season. Before it, he had played 10 minutes in total. His last Premier League goal was in September 2025.

## What Iraola said

Chiesa ran straight to coach Andoni Iraola to celebrate. Iraola said he was "delighted" for him, and praised the energy of all his substitutes. Chiesa got his chance because Cody Gakpo and Victor Munoz were missing.

## Will he stay?

ESPN writes that Italian clubs are interested in the 29-year-old and that he could still leave in January. He came to Liverpool from Juventus in 2024 and has started only two Premier League matches since then.${source(["ESPN", "https://www.espn.com/soccer/story/_/id/50924347/federico-chiesa-liverpool-premier-league"], ["ESPN: Iraola's words", "https://www.espn.com/soccer/story/_/id/50924166/liverpool-aston-villa-federico-chiesa-andoni-iraola"])}`,
  },
  {
    slug: "mason-mount-out-few-weeks-manchester-united",
    title: "Mount is out for a few weeks, Pochettino says",
    subtitle: "The midfielder will probably miss the FA Cup match against his old club Chelsea.",
    category: "Injuries",
    publishAt: "2026-12-30T23:25:00Z",
    cover: "/players/mount.jpg",
    tags: ["Injuries", "Manchester United", "Premier League"],
    body: `Mason Mount will not play for Manchester United for a few weeks. Coach Mauricio Pochettino said it before Wednesday's match against Sunderland and called it a small injury.

Mount played the whole match in the 2-0 win over Nottingham Forest on Sunday. He then missed training and was not in the squad for Sunderland. Andrey Santos started in his place, and United won 2-0 again.

## What he will miss

- **Brighton away** on Saturday, 2 January
- **Newcastle at home** on 7 January
- Probably **Chelsea away** in the FA Cup on 10 January, his 28th birthday

## Pochettino wants new players

United are now four points above the relegation places. Pochettino said the squad needs better balance and new energy, and that the club is working on it. Striker Benjamin Sesko is injured too.${source(["Goal", "https://www.goal.com/en/news/mason-mount-ruled-out-few-weeks-man-utd-injury-blow-miss-fa-cup-reunion-chelsea/blt682491666aba138a"], ["Yahoo Sports", "https://sports.yahoo.com/soccer/articles/manchester-united-dealt-fresh-injury-220443381.html"], ["Evening Standard", "https://www.aol.co.uk/articles/mauricio-pochettino-issues-manchester-united-221153000.html"])}`,
  },
  {
    slug: "zaire-emery-psg-contract-arsenal-chelsea-liverpool",
    title: "Three English clubs like Zaire-Emery, but PSG want to keep him",
    subtitle: "TEAMtalk names Arsenal, Chelsea and Liverpool. Paris are working on a new contract.",
    category: "Rumours",
    publishAt: "2026-12-30T23:24:00Z",
    cover: "/players/zaire-emery.jpg",
    tags: ["Rumours", "Paris Saint-Germain", "Ligue 1"],
    body: `Arsenal, Chelsea and Liverpool are all interested in Paris Saint-Germain midfielder Warren Zaire-Emery, TEAMtalk reports. None of the clubs has confirmed it.

According to the report, PSG are not worried. They are talking to the 20-year-old about a longer contract and expect to finish it in 2027. His present deal runs until 2029, so Paris do not have to sell.

## Why he could be interested

Zaire-Emery often plays as a full-back and not in midfield, where Vitinha, Joao Neves and Fabian Ruiz are his rivals. TEAMtalk says English clubs would offer him a fixed place in midfield.

He played his first match for PSG in 2022, when he was 16. He now has more than 200.${source(["TEAMtalk", "https://www.teamtalk.com/news/psg-push-warren-zaire-emery-contract-talks-arsenal-chelsea-liverpool-monitor-midfielder"], ["The Hard Tackle", "https://thehardtackle.com/transfer-news/2026/12/30/psg-stepping-up-talks-with-warren-zaire-emery-amid-arsenal-chelsea-links/"])}`,
  },
  {
    slug: "de-bruyne-chooses-psv-over-paris-fc",
    title: "De Bruyne chooses PSV over Paris FC, reports say",
    subtitle: "The midfielder is close to leaving Napoli. The clubs have not announced a deal yet.",
    category: "Rumours",
    publishAt: "2026-12-30T19:26:00Z",
    cover: "/players/de-bruyne.jpg",
    tags: ["Rumours", "Napoli", "Serie A"],
    body: `Kevin De Bruyne wants to join PSV Eindhoven and not Paris FC, transfer reporter Sacha Tavolieri says. Paris FC made a late attempt to sign him, but it did not change his mind, Goal writes. Neither Napoli nor PSV has confirmed the move.

## The contract

Italian reporter Nicolo Schira says the deal would run until 2028, with an option for one more year. The 35-year-old's contract with Napoli ends in the summer.

## The price

The numbers are different in each report. Goal speaks of a package of about 6 million euros. The Italian site Calciomercato wrote earlier that PSV offered 3 million, plus 2 million if they win the Dutch league.

## Why PSV

One reason is family: Eindhoven is close to Belgium. De Bruyne has not trained with Napoli since the Christmas break, according to Goal.${source(["Goal", "https://www.goal.com/en/news/psv-race-kevin-de-bruyne-napoli-exit-eredivisie-paris-fc-transfer-attempt-/blt056f19156b8d8cf1"], ["Yahoo Sports", "https://sports.yahoo.com/soccer/articles/kevin-bruyne-psv-french-journalist-173004266.html"])}`,
  },
  {
    slug: "mario-hermoso-new-roma-contract-2028",
    title: "Roma keep Hermoso with a new contract until 2028",
    subtitle: "The club confirmed it on Wednesday. The defender had been linked with Inter.",
    category: "Serie A",
    publishAt: "2026-12-30T19:25:00Z",
    cover: "/players/roma.jpg",
    tags: ["AS Roma", "Serie A"],
    body: `Mario Hermoso stays at Roma. The club announced on Wednesday that the Spanish defender has a new contract until 2028, with an option for one more year.

His old deal was due to end this summer, and there was talk of a free move to Inter. That is now over.

Hermoso, 31, came to Rome in 2024. He has played 68 matches for the club and scored nine goals. One of them came in the 2-2 draw at Paris Saint-Germain in the Champions League in November.

Roma are fourth in Serie A with 33 points from 16 matches. Their next game is at home to Frosinone on Saturday.${source(["AS Roma", "https://www.asroma.com/it/notizie/76428/mario-hermoso-rinnova-il-contratto"], ["Goal", "https://www.goal.com/en/news/mario-hermoso-new-roma-contract-2028-end-free-transfer-talk-inter-gasperini/blt7ff28ccd1637c38e"])}`,
  },
  {
    slug: "jude-bellingham-real-madrid-new-contract-2032",
    title: "Bellingham has signed a new Real Madrid deal, AS reports",
    subtitle: "The Spanish newspaper says it runs until 2032. The club has not announced it yet.",
    category: "La Liga",
    publishAt: "2026-12-30T15:31:00Z",
    cover: "/players/bellingham.jpg",
    tags: ["Real Madrid", "La Liga"],
    body: `Jude Bellingham has signed a new contract with Real Madrid, the Spanish newspaper AS reports. It says the deal keeps the England midfielder at the club until 2032. His present contract ends in 2029.

Real Madrid did not want to comment. AS expects the official news in the first days of January.

## What we know about the deal

According to AS, the two sides agreed about a month and a half ago. The new contract would make Bellingham one of the best paid players in the squad, with a large release clause. The report gives no exact salary.

Bellingham came to Madrid from Borussia Dortmund in June 2023.${source(["Irish Examiner", "https://www.irishexaminer.com/sport/soccer/arid-41955637.html"], ["Goal", "https://www.goal.com/en/news/bellingham-renews-real-madrid-contract-as-date-set-for-official-announcement/blt05c8380d12bab582"])}`,
  },
  {
    slug: "kenan-yildiz-psg-juventus-january",
    title: "PSG want Yildiz, but the money is a problem",
    subtitle: "Reports in Italy say the Juventus forward wants a higher salary than Paris have offered.",
    category: "Rumours",
    publishAt: "2026-12-30T15:30:00Z",
    cover: "/players/juventus-psg.jpg",
    tags: ["Rumours", "Juventus", "Paris Saint-Germain"],
    body: `Paris Saint-Germain want Juventus forward Kenan Yildiz in January, several Italian newspapers report. The 21-year-old is not sure about the move. Neither club has confirmed anything.

## The salary

Corriere dello Sport says PSG offered him about 6 million euros a season. He earns around 6.5 million in Turin, the newspaper writes, and would want about 10 million in Paris.

## The price

The reports do not agree here. La Gazzetta dello Sport expects a PSG offer of more than 100 million euros. Sky Sport Italia says Juventus want about 120 million. According to Corriere dello Sport, there was no official offer by Tuesday night.

## Why now

PSG lost Khvicha Kvaratskhelia and Desire Doue to knee injuries. Yildiz has had a hard season too: he broke a bone in his foot and has played only two Serie A matches. He signed a new Juventus contract until 2030 in February.${source(["Goal", "https://www.goal.com/en/news/corriere-dello-sport-yildiz-has-doubts-as-psg-offer-6-million-a-season-but-he-wants-10-million/blt73a85dcce66e3931"], ["Get Italian Football News", "https://sports.yahoo.com/soccer/articles/juventus-kenan-yildiz-wants-bigger-072200776.html"], ["Turkiye Today", "https://www.turkiyetoday.com/sports/psg-prepares-100m-plus-offer-for-juventus-star-kenan-yildiz-report-3235513"])}`,
  },
  {
    slug: "chelsea-fantasy-premier-league-ban-morgan-rogers",
    title: "Chelsea tell players to quit Fantasy Premier League",
    subtitle: "Morgan Rogers picked a teammate as his captain, and fans guessed the line-up.",
    category: "Premier League",
    publishAt: "2026-12-30T15:29:00Z",
    cover: "/players/rogers.jpg",
    tags: ["Chelsea", "Premier League"],
    body: `Chelsea have told their players and staff to delete their Fantasy Premier League accounts, according to reports in England.

## What happened

Joao Pedro had not started a league match since October because of an injury. Before the game at Coventry City, his teammate Morgan Rogers put him in his fantasy team and made him captain. Fans saw it and guessed that Pedro would start.

They were right. Pedro scored three goals and Chelsea won 3-1 on Sunday.

## What Alonso said

Coach Xabi Alonso said after the match that he had not known about it, but that the club had talked about this subject before. Staff had already been warned about leaks in the autumn.

Chelsea are not the first. SPORTbible writes that Arsenal set similar rules in November, after Christos Tzolis made himself captain before a match at Liverpool.${source(["Football London", "https://www.aol.co.uk/articles/chelsea-team-news-leak-forces-193120000.html"], ["Goal", "https://www.goal.com/en/news/chelsea-ban-fpl-accounts-after-joao-pedro-leak/blt7238b5cecda2950d"], ["SPORTbible", "https://www.sportbible.com/football/premier-league/chelsea-morgan-rogers-leak-fpl-ban-premier-league-clubs-979980-20261230"])}`,
  },
  {
    slug: "amad-diallo-psg-manchester-united-january",
    title: "PSG want Amad Diallo, and Man United may listen",
    subtitle: "Injuries have left Paris short of wingers. The reports do not agree on how ready United are to sell.",
    category: "Rumours",
    publishAt: "2026-12-30T11:27:00Z",
    cover: "/players/amad.jpg",
    tags: ["Rumours", "Manchester United", "Paris Saint-Germain"],
    body: `Paris Saint-Germain are interested in Manchester United winger Amad Diallo, talkSPORT reports. Khvicha Kvaratskhelia and Desire Doue are both injured, so PSG need another attacker. Neither club has confirmed anything.

## Would United sell?

The reports differ. TalkSPORT says United are open to offers because they need money for new players. Fabrizio Romano says the 24-year-old is not officially for sale, but that a good offer for a permanent move could change that. He speaks of phone calls so far, not of a bid.

AC Milan and Atletico Madrid have also asked about him, according to Romano. Milan's coach is Ruben Amorim, who worked with Diallo at United.

## Little time on the pitch

Diallo has no goals and no assists in eight Premier League matches this season, Goal writes. He stayed on the bench for the whole 2-0 win over Nottingham Forest on Sunday. His contract runs until June 2030.${source(["ESPN", "https://www.espn.com/soccer/story/_/id/50918388/transfer-rumors-news-psg-manchester-united-amad-diallo"], ["Goal", "https://www.goal.com/en-us/news/man-utd-amad-diallo-psg-ac-milan-atletico-madrid-transfer/blt3d54fa48f3a72678"], ["Football365", "https://www.football365.com/news/romano-reveals-man-utd-psg-calls-shock-transfer"])}`,
  },
  {
    slug: "lamine-yamal-back-training-barcelona-espanyol-derby",
    title: "Lamine Yamal trains again before the Barcelona derby",
    subtitle: "He has been out for almost a month. Barcelona visit Espanyol on Saturday.",
    category: "La Liga",
    publishAt: "2026-12-30T08:27:00Z",
    cover: "/players/yamal.jpg",
    tags: ["Barcelona", "La Liga"],
    body: `Lamine Yamal is back with the Barcelona squad. The winger trained with the team on Tuesday, almost a month after he hurt his hamstring against Atletico Madrid on 2 December.

Barcelona play Espanyol away on Saturday, 2 January. Yamal could be available, but we do not know yet how long he can play.

## Joan Garcia and his mask

Goalkeeper Joan Garcia trained with a protective mask. He broke his nose against Real Sociedad when he ran into his teammate Pau Cubarsi. The doctors still have to say if he can play on Saturday.

## Still out

- **Andreas Christensen** has a new muscle problem and will miss the derby. There is no return date.
- **Frenkie de Jong** did not train. The target for him is the match against Osasuna on 10 January.${source(["Goal", "https://www.goal.com/en-za/news/barcelona-duo-return-major-boost-for-flick-s-side-ahead-of-the-derby/bltd362bdef98d9fc77"], ["Barca Universal", "https://barcauniversal.com/barcelona-receive-double-injury-boost-ahead-of-espanyol-clash-veteran-duo-still-absent/"])}`,
  },
  {
    slug: "de-bruyne-napoli-paris-fc-psv-january",
    title: "De Bruyne could leave Napoli: Paris FC and PSV want him",
    subtitle: "Foot Mercato says Paris FC have joined the race. No club has confirmed it.",
    category: "Rumours",
    publishAt: "2026-12-30T08:26:00Z",
    cover: "/players/de-bruyne.jpg",
    tags: ["Rumours", "Napoli", "Serie A"],
    body: `Kevin De Bruyne may leave Napoli in January. The French site Foot Mercato reports that Paris FC have held talks with the 35-year-old midfielder and that he is open to the move. None of the clubs has confirmed this.

PSV Eindhoven were the favourites until now, but their talks with Napoli have slowed down. Football Italia writes that Napoli want 7 million euros. PSV are said to have offered 5 million plus bonuses.

De Bruyne has played 13 Serie A matches this season, with four goals and two assists. According to the reports, he wants to play further forward than he does now.${source(["Football Italia", "https://football-italia.net/report-de-bruyne-eager-paris-fc-psv-napoli/"], ["Get French Football News", "https://www.getfootballnewsfrance.com/2026/kevin-de-bruyne-holds-talks-to-join-paris-fc/"])}`,
  },
  {
    slug: "donnarumma-dropped-rulli-man-city-goalkeeper-tottenham",
    title: "Donnarumma or Rulli? Maresca will not say who starts next",
    subtitle: "Manchester City dropped their number one at Everton, and his replacement kept a clean sheet.",
    category: "Premier League",
    publishAt: "2026-12-30T07:27:00Z",
    cover: "/players/rulli-donnarumma.jpg",
    tags: ["Manchester City", "Premier League"],
    body: `Gianluigi Donnarumma was left out of the Manchester City team that drew 0-0 at Everton on Tuesday. Geronimo Rulli took his place and made his first Premier League start.

The Argentina goalkeeper used the chance. He made a double save in the first half, from Tyrique George and Charly Alcaraz, and City left with a point.

## Why Donnarumma was dropped

On Saturday he threw the ball straight to Newcastle's Jacob Murphy, who scored. City still won 2-1. Sky Sports counts six errors by the Italian that led to goals this season, twice as many as any other player in Europe's top five leagues.

## What happens now

City play Tottenham at home on Sunday. Coach Enzo Maresca was asked who will be in goal and said it was too early to decide.

Rulli is 34. He joined from Marseille last summer and had only played in the Carabao Cup for City before Tuesday.${source(["ESPN", "https://www.espn.com/soccer/story/_/id/50911824/gianluigi-donnarumma-dropped-man-city-everton"], ["Sky Sports", "https://skysports.com/football/news/12040/13627816/geronimo-rulli-who-is-the-manchester-city-goalkeeper-set-to-replace-gianluigi-donnarumma-in-enzo-marescas-side"])}`,
  },
  {
    slug: "rayan-cherki-considers-manchester-city-future",
    title: "Cherki is thinking about leaving Man City, L'Equipe reports",
    subtitle: "The French playmaker is often on the bench under Enzo Maresca. Nothing is confirmed.",
    category: "Rumours",
    publishAt: "2026-12-30T07:26:00Z",
    cover: "/players/cherki.jpg",
    tags: ["Rumours", "Manchester City"],
    body: `Rayan Cherki is considering his future at Manchester City, the French newspaper L'Equipe reports. Neither the club nor the player has confirmed it.

The report says his relationship with coach Enzo Maresca is difficult. Cherki, 23, was on the bench on Saturday against Newcastle, for the fourth time in December, and played only about the last 10 minutes.

Goal says he has 9 goals and 6 assists in 24 matches this season, but only 16 of those were starts. Maresca often prefers Enzo Fernandez.

His contract runs until 2030, so City do not have to sell. The reports do not name a club that has made an offer.${source(["ESPN", "https://www.espn.com/soccer/story/_/id/50908013/transfer-rumors-news-man-united-mateta-crystal-palace"], ["Goal", "https://www.goal.com/en/news/because-of-maresca-manchester-city-star-weighs-up-exit/blt9b53a4ddf299c3dd"])}`,
  },
  {
    slug: "marmoush-answers-de-zerbi-goal-tottenham-brighton",
    title: "Marmoush answers De Zerbi's criticism with a goal",
    subtitle: "The Tottenham coach dropped him on Saturday. On Tuesday he was full of praise.",
    category: "Premier League",
    publishAt: "2026-12-30T07:25:00Z",
    cover: "/players/marmoush.jpg",
    tags: ["Tottenham", "Premier League"],
    body: `Omar Marmoush needed four minutes to answer his coach. Back in the Tottenham team for the first time since 6 December, he scored early in the 1-1 draw with Brighton on Tuesday.

Roberto De Zerbi had criticised the Egyptian in public and left him out of the 1-0 win over Bournemouth on Saturday. After the Brighton match he said he loved the reaction. He had not asked for goals, he explained, only for pride.

It was only Marmoush's second goal for Spurs. He could have had another: he hit the crossbar in the second half.

De Zerbi was less happy with referee Jared Gillett. Tottenham's players said they heard no whistle before the free kick that led to Brighton's goal. Brighton coach Fabian Hurzeler said the whole stadium heard it.${source(["ESPN", "https://www.espn.com/soccer/story/_/id/50913810/tottenham-omar-marmoush-roberto-de-zerbi"])}`,
  },
  {
    slug: "transfer-rumours-donnarumma-endrick-carreras-gittens",
    title: "Transfer rumours: Donnarumma to Inter, Endrick to Milan",
    subtitle: "The window opens on Friday. Here is what the papers say about five big names.",
    category: "Rumours",
    publishAt: "2026-12-30T04:32:00Z",
    cover: "/players/donnarumma-endrick.jpg",
    tags: ["Rumours", "Inter", "AC Milan", "Real Madrid"],
    body: `None of these moves is confirmed by a club. This is what the media report.

## Gianluigi Donnarumma: Manchester City to Inter

Gazzetta dello Sport says Inter are quietly working on a deal for the goalkeeper. It also calls a January move almost impossible and points to the summer. His contract runs until June 2030 and his wages are high.

## Endrick: Real Madrid to AC Milan

Gazzetta dello Sport reports that Milan want the striker in January. The figure mentioned in Italy is about 70 million euros plus bonuses, with an option for Madrid to buy him back.

## Kenan Yildiz: Juventus to PSG

The reports disagree. Gazzetta dello Sport and the ANSA news agency describe talks. Sky Sport in Italy says there has been no offer and no contact.

## Alvaro Carreras: Real Madrid to Liverpool or Chelsea

Diario Sport names both English clubs and says Madrid would listen to an offer of 50 million euros.

## Jamie Gittens: Chelsea to Roma

Corriere dello Sport links the winger with a move to Rome.${source(["ESPN", "https://www.espn.com/soccer/story/_/id/50908013/transfer-rumors-news-man-united-mateta-crystal-palace"], ["Sports Mole", "https://www.sportsmole.co.uk/football/man-city/transfer-talk/news/inter-milan-quietly-working-to-sign-donnarumma-but-january-exit-unlikely_611941.html"], ["The Italian Soccer Report", "https://italiansoccerreport.substack.com/p/the-italian-soccer-report-dec-28"])}`,
  },
  {
    slug: "man-united-january-transfer-rumours-bassey-kelly-fernandez",
    title: "Man United in January: who could come and who could go",
    subtitle: "A striker and a centre-back are the priorities, ESPN reports. Money is tight.",
    category: "Rumours",
    publishAt: "2026-12-30T04:31:00Z",
    cover: "/players/rashford.jpg",
    tags: ["Rumours", "Manchester United"],
    body: `Manchester United are 17th and need help. ESPN expects two signings in January, perhaps three, with a centre-forward and a centre-back first on the list. Nothing here is confirmed by the club.

## Who could come

- **Calvin Bassey, Fulham.** ESPN calls the defender a top target. Ayden Heaven could go the other way as part of the deal.
- **Lloyd Kelly, Juventus.** The Telegraph reports that Juventus would sell the centre-back for 30 million euros.
- **Roberto Fernandez, Espanyol.** The striker is linked with United and several other clubs.
- **Jean-Philippe Mateta, Crystal Palace.** Unlikely, says ESPN, because the price is about 40 million pounds.

## Who could go

ESPN names Joshua Zirkzee, Lisandro Martinez and Amad Diallo among the players who might leave. Martinez is out of contract at the end of the season. Mauricio Pochettino wants to keep Marcus Rashford, although Bayern Munich are interested in a loan.${source(["ESPN", "https://www.espn.com/soccer/story/_/id/50901619/man-united-january-transfers-signings-exits"], ["FootballTransfers", "https://www.footballtransfers.com/en/transfer-news/uk-premier-league/2026/12/man-utd-given-green-light-to-pursue-eur30m-calvin-bassey-alternative"])}`,
  },
  {
    slug: "everton-tottenham-roberto-fernandez-espanyol-clause",
    title: "Everton and Spurs linked with Espanyol striker Fernandez",
    subtitle: "He has 10 goals in 18 games. Espanyol say he is not for sale.",
    category: "Rumours",
    publishAt: "2026-12-30T04:30:00Z",
    cover: "/players/everton-tottenham.jpg",
    tags: ["Rumours", "Everton", "Tottenham"],
    body: `Everton and Tottenham are thinking about paying the release clause of Espanyol striker Roberto Fernandez, the Spanish newspaper Sport reports. He is 24 and has scored 10 goals in 18 games this season.

The clause is said to be 35 million euros now and 40 million from 15 January. Another report puts it at 30 million.

Espanyol do not want to sell. Sporting director Monchi said this month that the club is not considering any talks and that Fernandez is a key player. If a club pays the clause, though, the choice is the player's.${source(["CaughtOffside", "https://www.caughtoffside.com/2026/12/27/tottenham-eye-bargain-move-for-in-form-24-year-old-before-release-clause-rises/"], ["SoccerNews", "https://soccernews.com/man-utd-target-fernandez-wont-leave-espanyol-says-monchi/410486"])}`,
  },
  {
    slug: "liverpool-nguessan-first-january-2027-signing",
    title: "Liverpool have the first Premier League signing of January",
    subtitle: "Djylian N'Guessan, 18, joins from Saint-Etienne but will not play at Anfield yet.",
    category: "Transfers",
    publishAt: "2026-12-30T04:29:00Z",
    cover: "/players/liverpool.jpg",
    tags: ["Transfers", "Liverpool", "Premier League"],
    body: `The January window opens on Friday, 1 January, and closes on 1 February. One Premier League deal is already done.

Liverpool agreed in September to sign French forward Djylian N'Guessan from Saint-Etienne. The move becomes official in January. He is 18, and the fee is reported to be 5 million euros.

Liverpool fans will have to wait to see him. He stays on loan at Brest in France until the end of the season.

As of 29 December, no other Premier League club had a confirmed January signing on the FootballTransfers list.${source(["Liverpool FC", "https://liverpoolfc.com/news/liverpool-agree-deal-sign-djylian-nguessan"], ["FootballTransfers", "https://www.footballtransfers.com/en/transfer-news/uk-premier-league/2026/11/premier-league-2027-january-transfers-done-deals-all-completed-confirmed-signings-official"])}`,
  },
  {
    slug: "premier-league-30-december-by-the-numbers",
    type: "ANALYSIS",
    title: "88 shots, 2 goals: Wednesday's Premier League by the numbers",
    subtitle: "Five games kick off at 19:30 GMT. Here is what the data says about each one, and our predictions.",
    category: "Premier League",
    publishAt: "2026-12-30T03:12:00Z",
    cover: "/news/premier-league-numbers-30-dec.jpg",
    tags: ["Premier League", "Predictions", "xG"],
    body: `Eighty-eight shots and two goals: that is Bournemouth's last five games. On Wednesday they face Crystal Palace, the team that gives up more expected goals than anyone else in the league.

## Coventry v Brentford

Going by the chances they gave up, Coventry should have let in about 30 goals. They let in 37. Brentford should have let in 28 and let in 17. No defence has beaten its numbers by more. Some of that is good goalkeeping, and some may be luck.

**Our prediction:** [Brentford, 54%](/match/coventry-city-vs-brentford-2026-12-30)

## Crystal Palace v Bournemouth

Bournemouth have missed 37 big chances this season. Only Brighton have missed more. But Palace have one clean sheet in 17 games.

**Our prediction:** [Bournemouth, 55%](/match/crystal-palace-vs-bournemouth-2026-12-30)

## Fulham v Arsenal

Arsenal kept seven clean sheets in their first ten games and none in the seven since. Their last four away games all finished level. Fulham have a bigger problem: they lost 2-0, 3-0 and 4-0, three games without a goal.

**Our prediction:** [Arsenal, 58%](/match/fulham-vs-arsenal-2026-12-30). The draw is at 24%.

## Manchester United v Sunderland

No team has taken more shots than United: 322. On expected goals they rank fifth, but in the table they are 17th. Sunderland are unbeaten in four, but all three of United's wins came at Old Trafford.

**Our prediction:** [Manchester United, 48%](/match/manchester-united-vs-sunderland-2026-12-30)

## Newcastle v Nottingham Forest

Newcastle have 16 points from eight away games and only nine from nine at home. Forest's chances were worth almost 28 goals and they scored 17. No team has wasted more.

**Our prediction:** [too close to call](/match/newcastle-united-vs-nottingham-forest-2026-12-30). Newcastle 37%, Forest 36%.

## How we count

The model uses goals, expected goals and home advantage from the first 17 rounds. It does not know who is injured, and it will get some of these wrong. This is football analysis, not betting advice.${source(["FPL Core Insights", "https://github.com/olbauday/FPL-Core-Insights"])}`,
  },
  {
    slug: "leeds-hit-hull-for-five-as-city-draw-at-everton",
    title: "Leeds hit Hull for five as City are held at Everton",
    subtitle: "Manchester City could only cut Arsenal's lead to three points, and Leeds climbed into the top four.",
    category: "Premier League",
    publishAt: "2026-12-30T03:10:00Z",
    cover: "/news/everton-manchester-city.jpg",
    tags: ["Premier League", "Leeds United", "Manchester City"],
    match: { home: "everton", away: "manchester-city" },
    body: `Manchester City drew 0-0 at Everton on Tuesday night and missed the chance to put real pressure on Arsenal. City are three points behind the leaders, who have a game in hand.

Enzo Maresca left out Gianluigi Donnarumma, and Geronimo Rulli kept a clean sheet on his Premier League debut. Everton came closest: Kiernan Dewsbury-Hall hit the crossbar. They have now gone eight league games without a win.

## Five for Leeds

Leeds won 5-0 at Hull and moved up to fourth. Dominic Calvert-Lewin scored an early penalty, his 11th league goal of the season. James Justin and Nico Elvedi made it three before half-time, and Anton Stach scored twice in the last ten minutes. It was Hull's first home defeat of the season.

## Spurs and Brighton share the points

Omar Marmoush put Tottenham ahead soon after returning to the starting team. Charalampos Kostoulas equalised before half-time and it finished 1-1. Brighton stay third.${source(["Al Jazeera", "https://www.aljazeera.com/sports/2026/12/29/man-city-stumble-in-everton-stalemate-brighton-held-by-spurs"])}`,
  },
  {
    slug: "premier-league-wednesday-30-december-seven-matches",
    title: "Seven Premier League matches on Wednesday: times and what to watch",
    subtitle: "Arsenal go to Fulham, and Aston Villa host Liverpool in the match of the night.",
    category: "Premier League",
    publishAt: "2026-12-30T03:08:00Z",
    cover: "/news/aston-villa-liverpool.jpg",
    tags: ["Premier League", "Fixtures"],
    body: `The last Premier League night of 2026 has seven matches. All times are GMT.

- **19:30** Fulham v Arsenal
- **19:30** Manchester United v Sunderland
- **19:30** Newcastle United v Nottingham Forest
- **19:30** Crystal Palace v Bournemouth
- **19:30** Coventry City v Brentford
- **20:15** Aston Villa v Liverpool
- **20:15** Ipswich Town v Chelsea

Arsenal have 38 points from 17 games and can go six clear of Manchester City with a win. At the other end, Fulham, Crystal Palace and Ipswich all have 13 points, one fewer than Manchester United.

You can follow every score live on our [matches page](/matches).${source(["Sport News Africa", "https://sportnewsafrica.com/en/news/premier-league-fixtures-midweek-schedule-and-kick-off-times-29-30-december-2026/"], ["SportScore", "https://sportscore.com/"])}`,
  },
  {
    slug: "aston-villa-v-liverpool-team-news-30-december",
    title: "Aston Villa v Liverpool: Kerkez banned, Van Dijk a doubt",
    subtitle: "Villa are unbeaten in 13 league games and only two points behind their visitors.",
    category: "Injuries",
    publishAt: "2026-12-30T03:06:00Z",
    cover: "/players/kerkez-van-dijk.jpg",
    tags: ["Aston Villa", "Liverpool", "Premier League"],
    match: { home: "aston-villa", away: "liverpool" },
    body: `Aston Villa will go above Liverpool if they win at Villa Park on Wednesday (20:15 GMT). Villa have 28 points and Liverpool 30.

Unai Emery's team have won three in a row and have not lost in 13 league games. Liverpool, coached by Andoni Iraola, drew 1-1 at Hull last time out.

## Who is missing

**Aston Villa:** Joao Gomes is suspended. Leon Goretzka and Amadou Onana are injured. Victor Lindelof is a doubt.

**Liverpool:** Milos Kerkez is suspended. Virgil van Dijk (knee) and Ryan Gravenberch (heel) are doubts. Conor Bradley, Hugo Ekitike and Wataru Endo are out for longer. Bradley Barcola and Cody Gakpo missed the Hull game but could be back.${source(["Sports Mole", "https://www.sportsmole.co.uk/football/aston-villa/top-four-race/preview/aston-villa-vs-liverpool-prediction-team-news-lineups_611993.html"])}`,
  },
  {
    slug: "fulham-v-arsenal-team-news-30-december",
    title: "Fulham v Arsenal: Saka unlikely as the leaders visit a team in trouble",
    subtitle: "Fulham have lost three in a row without scoring.",
    category: "Injuries",
    publishAt: "2026-12-30T03:04:00Z",
    cover: "/players/saka.jpg",
    tags: ["Fulham", "Arsenal", "Premier League"],
    match: { home: "fulham", away: "arsenal" },
    body: `Arsenal finish 2026 at Craven Cottage on Wednesday (19:30 GMT), top of the table and sure to stay there overnight. They drew 1-1 at Crystal Palace on Sunday.

Fulham are in the bottom three. They have lost their last three league games without scoring, the latest 4-0 to Brighton, and there is pressure on manager Alvaro Arbeloa.

## Who is missing

**Fulham:** Ryan Sessegnon, Oscar Bobb, Josh King and Benjamin Lecomte are injured. Antonee Robinson and Shea Charles are back from suspension.

**Arsenal:** Bukayo Saka has a thigh injury and only a small chance of playing.${source(["Sports Mole", "https://www.sportsmole.co.uk/football/arsenal/preview/fulham-vs-arsenal-prediction-team-news-lineups_611947.html"])}`,
  },
  {
    slug: "manchester-united-injury-update-before-sunderland",
    title: "Manchester United: Martinez trains, Mount a doubt for Sunderland",
    subtitle: "Mauricio Pochettino says his injured players will be checked day by day.",
    category: "Injuries",
    publishAt: "2026-12-30T03:02:00Z",
    cover: "/players/mount.jpg",
    tags: ["Manchester United", "Sunderland", "Premier League"],
    match: { home: "manchester-united", away: "sunderland" },
    body: `Lisandro Martinez trained on Tuesday and could return when Manchester United play Sunderland at Old Trafford on Wednesday (19:30 GMT). The defender had been out for three weeks.

Mason Mount missed the session with a knock from the 2-0 win over Nottingham Forest. Joshua Zirkzee was also absent. Matheus Cunha did not play against Forest because of injury and illness, and Matthijs de Ligt is still out with a back problem.

Leny Yoro, Carlos Baleba, Benjamin Sesko and Manuel Ugarte are long-term absentees.

United are 17th with 14 points, one place above the bottom three. Sunderland have 17.${source(["Newshub", "https://www.newshub.co.uk/sport/2026/12/29/pochettino-gives-man-utd-injury-update-before-sunderland/"])}`,
  },
  {
    slug: "napoli-agree-andre-deal-with-corinthians",
    title: "Napoli close to signing Andre from Corinthians",
    subtitle: "The Brazilian midfielder is due for a medical on Wednesday, according to reports in Italy.",
    category: "Transfers",
    publishAt: "2026-12-30T03:00:00Z",
    cover: "/news/napoli.jpg",
    tags: ["Napoli", "Transfers", "Serie A"],
    body: `Napoli have agreed a deal for the young Brazilian midfielder Andre, Italian media report. The fee is said to be close to 13 million euros. He is expected to have a medical on Wednesday and then sign for five years.

Striker Lorenzo Lucca could leave. Napoli and Genoa are in advanced talks about a loan.

Frosinone have already completed a signing: Swedish forward Paulos Abraham joins from Hammarby on a five-year contract.${source(["Yardbarker", "https://yardbarker.com/soccer/articles/transfer_news_in_italy_29_december_napoli_land_andr_lucca_nears_genoa_cagliari_overhaul_and_abraham_joins_frosinone/s1_17790_44775552"])}`,
  },
  {
    slug: "football-this-weekend-1-3-january-2027",
    title: "No big matches on New Year's Eve: when football is back",
    subtitle: "The top five leagues rest on 31 December. Leeds and Everton open 2027.",
    category: "Premier League",
    publishAt: "2026-12-30T02:58:00Z",
    cover: "/news/leeds-united-everton.jpg",
    tags: ["Fixtures", "Premier League", "La Liga", "Serie A", "Ligue 1"],
    match: { home: "leeds-united", away: "everton" },
    body: `There are no matches in Europe's top five leagues on Thursday 31 December. The first one of the new year is **Leeds United v Everton** on Friday 1 January at 20:00 GMT.

Manchester United go to Brighton on Saturday 2 January (12:30 GMT), and Manchester City play Tottenham on Sunday.

La Liga, Serie A and Ligue 1 are back the same weekend. Real Madrid host Getafe, Barcelona visit Espanyol, and Juventus go to Bologna.

See days, times and live scores on our [matches page](/matches).${source(["openfootball", "https://github.com/openfootball/football.json"], ["SportScore", "https://sportscore.com/"])}`,
  },
];
