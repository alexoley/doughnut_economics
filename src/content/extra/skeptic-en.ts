import type { Extra } from './types';

export const skepticEn: Extra['skeptic'] = {
  lead: 'Ten of the strongest objections to Doughnut Economics, put the way serious critics put them — with our answers, where the critics are right, and what remains disputed.',
  intro: [
    'An idea that is afraid of criticism does not deserve trust. Each objection here is stated in its strongest form, not as a straw man.',
    'Every card follows the same order: the objection, a short answer, a detailed answer, where the skeptic is right, what remains disputed, and the sources. Where we have no good answer, we say so.',
  ],
  topicLabel: 'Show objections about',
  topics: {
    all: 'All topics',
    growth: 'Growth',
    fairness: 'Fairness',
    science: 'Science and data',
    practice: 'Practice',
    politics: 'Power and politics',
  },
  shown: '{n} of {total} objections shown',
  labels: {
    objection: 'Objection',
    voice: 'Who argues this',
    shortAnswer: 'Short answer',
    fullAnswer: 'Detailed answer',
    skepticRight: 'Where the skeptic is right',
    contested: 'What remains disputed',
    copyLink: 'Copy a link to this objection',
    linkCopied: 'Link copied',
    counter: '{n} of {total}',
    index: 'All objections',
    askLabel: 'A skeptic asks',
  },
  poll: {
    question: 'Did this change your mind?',
    yes: 'Yes',
    partly: 'Partly',
    no: 'No',
    saved: 'Your answer is kept on this device only. Nobody collects the answers, so there are no results to show.',
    clear: 'Clear my answer',
  },
  items: [
    {
      id: 'utopia',
      topic: 'growth',
      ask: 'Isn’t this a utopia?',
      objection:
        'It is a utopia. No society will give up growth of its own free will: jobs, pensions and public budgets are built on it. A pretty diagram will not survive the first election.',
      shortAnswer:
        'The Doughnut does not ban growth; it refuses to make growth the goal. Countries with low incomes need growth, and the framework says so. For rich countries, its authors openly question the pursuit of endless growth — we don’t hide that.',
      answer: [
        'Kate Raworth calls her position “agnostic” about growth: an economy should help people thrive whether or not GDP rises. Where basic needs are unmet, more income and more production are part of the way out of the hole.',
        'For wealthy countries the authors go further. In 2024 Raworth wrote that rich countries keep putting GDP growth ahead of tackling inequality and protecting the living world, and that decoupling emissions and material use from growth in high-income economies is not happening anywhere near fast enough. She calls for exploring “postgrowth” possibilities, particularly in wealthy economies.',
        'Growth alone has not closed the gap. Between 2000 and 2022 world GDP more than doubled, yet the median share of people falling short went down only from 47% to 35%, while median overshoot rose from 75% to 96%.',
        'A 2018 study of about 150 countries found that none meets its people’s basic needs at a level of resource use that could be sustained for everyone. It also found that physical needs — food, sanitation, electricity, an end to extreme poverty — could likely be met for all people within planetary boundaries.',
      ],
      skepticRight: [
        'Jobs, pensions, public debt and much of the welfare state in rich countries are designed around steady growth. Nobody has yet shown, for a whole country, how to keep them stable without it.',
        'No country is inside the Doughnut today. Raworth names Costa Rica as the closest — and closest is not the same as arrived.',
      ],
      contested: [
        'Whether rich countries can keep people well with little or no growth is the central open question. Some researchers expect clean technology to separate growth from damage fast enough; the Doughnut’s authors doubt it on the evidence so far.',
        'The same study estimates that more ambitious goals, such as high life satisfaction for everyone, would need two to six times the sustainable level of resource use under today’s links between resources and well-being.',
        'Some critics find “growth agnosticism” too risky; others find it too soft (see the last objection on this page).',
      ],
      sources: ['raworthBook', 'raworthImf2024', 'fanningRaworth2025', 'eciOxford2025', 'oneill2018'],
    },
    {
      id: 'milanovic',
      topic: 'growth',
      ask: 'Can poverty end without big global growth?',
      objection:
        'The world is not only unequal — it is poor. Freeze the world economy at today’s size, and lifting the poorest would mean cutting the incomes of everyone above the global average by about two-thirds. No electorate anywhere would accept that. Without large growth in world GDP, poverty will not be beaten.',
      voice: 'The economist Branko Milanovic, in a 2017 essay on “degrowth”, republished in 2025.',
      shortAnswer:
        'Milanovic’s arithmetic is a serious challenge, and we set it out as he does. Raworth’s reply is that the Doughnut is not a plan to freeze world GDP: it welcomes growth where people are in the hole and questions it where economies already push through the ceiling. We do not declare a winner.',
      answer: [
        'His calculation, with his 2017 figures: if world GDP is fixed and incomes stay as they are, the roughly 15% of humanity living on less than $1.90 a day stays in extreme poverty. If instead everyone is brought to the global mean income — about $5,500 per person per year at purchasing power parity — the incomes of the richest 27% must fall by almost two-thirds, and those of the richest 10% by 80%.',
        'He concludes that such a squeeze would find no political support anywhere, and argues instead for taxing the most emission-intensive goods and services and for putting new technology to work for the environment.',
        'Raworth’s position is different from the “degrowth” he criticises: meet everyone’s needs within planetary limits, with growth where it is needed and a postgrowth direction mainly for wealthy economies.',
        'The 2025 Nature analysis shows why distribution matters as much as size: the richest 20% of countries, with 15% of the world’s people, cause more than 40% of overshoot, while the poorest 40% of countries, with 42% of people, bear more than 60% of shortfall.',
      ],
      skepticRight: [
        'Lifting billions of people out of poverty needs far more food, housing, energy and services in poorer countries. The Doughnut does not dispute that.',
        'Redistribution on the scale in his scenario has never happened in any recorded society: the global Gini index would have to fall from about 65 to zero.',
      ],
      contested: [
        'How much global growth — and growth of what — fits under the ceiling depends on how fast production can be made cleaner, which is itself disputed.',
        'Whether a rich world that stops chasing growth would help or hurt poorer countries through trade, investment and aid is an open debate.',
        'Both sides want to end poverty. They disagree about the path, and the evidence does not settle it yet.',
      ],
      sources: ['milanovic2017', 'raworthImf2024', 'raworthBook', 'fanningRaworth2025'],
    },
    {
      id: 'western',
      topic: 'fairness',
      ask: 'Isn’t this a Western idea imposed on everyone?',
      objection:
        'The Doughnut was born in Oxford and made famous by Amsterdam. It is one more Western framework that will be exported to the rest of the world — with its priorities, its data and its idea of what a good life is.',
      shortAnswer:
        'Its origin is Western, and the concern is fair. Amsterdam, Barcelona or Glasgow cannot answer it, so look at places that took the Doughnut up on their own terms: Ipoh in Malaysia, Mexico City, Thimphu in Bhutan, Maniyur in India. Who decides what “enough” means is still open.',
      answer: [
        'The social foundation is built on the UN Sustainable Development Goals, which every UN member state agreed in 2015 — not on the views of one school.',
        'The method expects each place to start by asking what thriving means for its own people, so the result is meant to differ from place to place.',
        'In 2026 the village council of Maniyur, in Kerala, India, built its budget for 2026–27 around the Doughnut. Ipoh, Mexico City and Thimphu are among the more than 50 local and regional governments that have worked with it.',
      ],
      skepticRight: [
        'The idea, the best-known city examples and much of the research come from Europe.',
        'A 2026 study by Paul Chatterton and co-authors finds that decolonial ideas are still rarely used in the Doughnut “portraits” that places draw of themselves.',
      ],
      contested: [
        'Who decides what “enough” means — and whose idea of a good life sets the foundation — has no settled answer.',
        'Some authors from the Global South suggest a two-stage path: fair growth first, then stabilisation. That would shift the emphasis of the whole framework.',
        'The Doughnut describes a safe space for humanity. Some ecologists argue that nature has value in itself, not only as a condition for human well-being.',
      ],
      sources: ['dealDoughnut', 'maniyur', 'dealOverview2025', 'critiqueDecolonial', 'critiqueSouth'],
    },
    {
      id: 'data',
      topic: 'science',
      ask: 'Aren’t the planetary boundaries contested science?',
      objection:
        'Planetary boundaries are contested science. Some ecologists call the biodiversity boundary implausible, the thresholds are uncertain, and global data are patchy. How can you build policy on numbers that scientists themselves argue about?',
      shortAnswer:
        'The disputes are real, and the Doughnut’s own authors list the limits of their data. A boundary marks the start of a zone of rising risk, not a precise cliff edge. The Doughnut is a compass with error bars, not a measuring instrument.',
      answer: [
        'In the 2025 update, Andrew Fanning and Kate Raworth name the limits themselves: data are incomplete; there is no global indicator for racial inequality; global averages hide inequality within countries; and the planetary boundaries concept is itself debated.',
        'The boundaries have been revised in public — in 2009, 2015 and 2023 — and their authors have answered critics in print. Revising estimates as evidence comes in is how science works.',
        'Think of a boundary as a speed limit: it does not mean a crash at one kilometre an hour over, but beyond it the risk grows. For several boundaries the measured values are far past the line — hazardous chemical production, for example, is more than 30 times its boundary.',
      ],
      skepticRight: [
        'The exact position of several boundaries is uncertain, biodiversity above all. Montoya, Donohue and Pimm (2018) argue that a “safe operating space” for biodiversity is a misleading idea.',
        'Counts differ by method and date: the Nature analysis finds at least six of nine boundaries crossed, with data to 2022; the 2025 Planetary Health Check counts seven of nine.',
      ],
      contested: [
        'Scaling global boundaries down to a country or a city needs assumptions — by population, by economic output, by historical responsibility — that are themselves disputed.',
        'Whether to wait for more precise thresholds or act on the risk ranges we have is a question of values as much as of science.',
      ],
      sources: ['fanningRaworth2025', 'pbResponse', 'biermannKim2020', 'critiquePbBiodiversity', 'phc2025', 'turnerWills2022'],
    },
    {
      id: 'greenwash',
      topic: 'practice',
      ask: 'Isn’t it greenwashing with a new logo?',
      objection:
        'It is “green growth” with a new logo. A council draws a doughnut in a slide deck and then expands the airport. Pretty diagrams suit people who do not want to change anything.',
      shortAnswer:
        'The risk is real — the Doughnut Economics Action Lab (DEAL), which develops the framework, itself warns against using it for branding. What counts is not a diagram but change you can check: in budgets, procurement and taxes, with public reporting and independent review.',
      answer: [
        'DEAL’s guidance for local governments asks them not to call themselves “Doughnut cities” and not to use the Doughnut as a label for business as usual.',
        'Useful tests for any place that says it works with the Doughnut: did a budget line, a purchasing rule or a tax change because of it? Is there regular public reporting with data? Has anyone outside the council checked it?',
        'Copenhagen published its 2025 Doughnut report openly. It identified 37 areas needing solutions, 18 of them linked to planetary boundaries, and fed proposals into budget negotiations. Grenoble assesses projects against both rings.',
      ],
      skepticRight: [
        'Most assessments of Doughnut policies are made by the councils themselves or their partners. Independent audits are almost absent.',
        'A diagram can sit alongside decisions that push further through the ceiling. Nothing in the framework stops that by itself.',
      ],
      contested: [
        'Copenhagen’s pilot ran from 2023 to 2025. How far it changed decisions, and whether it continues, is open.',
        'A 2025 study of Cornwall’s experience argues that without challenging the wider economic system, the Doughnut risks becoming a convenient label.',
      ],
      sources: ['dealCitiesTheme', 'dealPrinciples', 'copenhagen2025', 'copenhagenMinutes2025', 'grenoble', 'critiqueGrowth'],
    },
    {
      id: 'rich',
      topic: 'fairness',
      ask: 'Who will pay for it?',
      objection:
        'The rich will not agree to pay. Capital moves to wherever taxes are lowest, and in the end the middle class pays for the transition.',
      shortAnswer:
        'This is the central political question, and the Doughnut does not answer it: the model contains no financing plan and no scheme of compensation. What it does is show who pushes hardest through the ceiling — and admit that the transition has losers.',
      answer: [
        'According to Fanning and Raworth (2025), the richest 20% of countries, with 15% of the world’s people, cause more than 40% of ecological overshoot. The poorest 40% of countries, with 42% of people, bear more than 60% of social shortfall.',
        'Likely losers include energy-intensive industries and the owners of some assets — fossil fuel reserves, for example — whose value depends on going on through the ceiling.',
        'Options that are discussed, each with supporters and opponents: carbon charges with the money returned to households; taxes on very large fortunes; an end to fossil fuel subsidies; retraining and income support for affected workers; phasing changes in so that people in the hole are protected first. These are options, not a ready-made plan.',
      ],
      skepticRight: [
        'Capital flight and tax competition are real limits for any single country or city.',
        'The Doughnut is a compass, not a tax code. By itself it raises no money.',
      ],
      contested: [
        'Who should be compensated, by how much and by whom is an open dispute.',
        'Whether a political majority exists for such measures is a question the Doughnut cannot answer.',
      ],
      sources: ['fanningRaworth2025', 'eciOxford2025'],
    },
    {
      id: 'authoritarian',
      topic: 'politics',
      ask: 'Can it work without democracy, or in a war?',
      objection:
        'It does not work under authoritarian regimes or in war zones. The Doughnut assumes open debate, trusted institutions and peace — exactly what a large part of humanity does not have.',
      shortAnswer:
        'The contradiction is real: political voice, peace and justice are part of the Doughnut’s own foundation, so where they are missing, part of the foundation is out of reach by definition. Local action is still possible, but it is limited.',
      answer: [
        'In 2021–2022, 71% of the world’s people lived in countries governed by an autocratic regime, up from 46% in 2000–2001, according to the Nature analysis. It is one of the indicators of the “political voice” dimension — and it got worse.',
        'Most practical work is local: the 2025 overview describes cities and regions, not national governments.',
        'People use the approach as a lens even in very hard conditions. In Lviv, Ukraine, a team analysed the city’s Northern District with the Doughnut. That was a study, not a policy adopted by the city.',
        'Some international tools are built by coalitions without a world government: more than 50 countries endorsed the launch declaration of the Tropical Forest Forever Facility in 2025.',
      ],
      skepticRight: [
        'Where people cannot speak freely, an honest picture of what they lack cannot be drawn, and its findings cannot be acted on.',
        'Global boundaries need global coordination. Action by cities and coalitions may fall short in scale.',
      ],
      contested: [
        'Carnegie Europe (2022) asks whether cities can change the economy at all when the main levers — taxes, trade, energy — sit with national governments.',
        'How to use the framework in war and recovery, when safety comes first, has barely been studied.',
      ],
      sources: ['fanningRaworth2025', 'dealOverview2025', 'lviv', 'tfffLaunch', 'carnegie2022'],
    },
    {
      id: 'complex',
      topic: 'science',
      ask: 'Isn’t input–output analysis too complex for ordinary people?',
      objection:
        'Input–output analysis is too complex. Nobody outside a research institute will understand a Leontief matrix — so decisions will again be made by experts behind closed doors.',
      shortAnswer:
        'There are two levels: a picture without formulas for conversation, and full models for policy. This site shows both — on the “How to count” page you can change demand in a small teaching model and watch the formula work.',
      answer: [
        'The core idea fits in one sentence: making one thing takes other things, which take other things in turn. Wassily Leontief’s method, recognised with the 1973 Nobel Prize in economics, adds up the whole chain.',
        'Real footprint studies use multi-regional tables such as EXIOBASE, with thousands of pairs of industry and country and the trade between them. That is specialist work.',
        'The results can still be shown clearly: “this T-shirt draws on cotton farms, power stations and ships” makes sense without the matrix.',
      ],
      skepticRight: [
        'The method has real limits: coefficients are fixed (it assumes each industry keeps the same recipe at any scale), industries are grouped into broad sectors, and the tables are published several years late.',
        'Different databases give noticeably different footprints for the same region, so the result depends on the choice of model.',
      ],
      contested: [
        'How much simplification is acceptable before a clear picture becomes misleading is a judgement call.',
        'Open data and open methods behind the clear picture make public scrutiny possible, but they do not guarantee it.',
      ],
      sources: ['leontiefNobel', 'eeioa', 'exiobase', 'mrioDifferences'],
    },
    {
      id: 'evidence',
      topic: 'practice',
      ask: 'Where is the proof that any place got better?',
      objection:
        'Show me one city where people’s lives got measurably better because of the Doughnut. Strategies, portraits and conferences are not results.',
      shortAnswer:
        'This is the strongest practical objection, and we do not have a strong answer. There are strategies, budgets and public reports. We found no rigorous study that measures a causal effect of the Doughnut on residents’ lives.',
      answer: [
        'What exists: more than 50 local and regional governments have worked or are working with the Doughnut. A peer-reviewed overview from 2025 describes how they use it — mostly as a strategy and assessment tool.',
        'Some places changed the documents that steer money: Maniyur in Kerala built its 2026–27 budget around the Doughnut, and Copenhagen’s 2025 report fed proposals into budget negotiations.',
        'Taking part is not proof of results. A fair test would compare places that used the Doughnut with similar places that did not, over several years. We have not found such a study.',
      ],
      skepticRight: [
        'Most of what is published are plans, portraits and progress reports written by councils or their partners.',
        'Places that take up the Doughnut may already be the ones most willing to change, so their progress cannot be credited to the framework alone.',
      ],
      contested: [
        'What should count as success — a changed decision, a changed budget or a changed outcome for residents — is itself debated.',
        'Outcomes such as emissions or housing take years and have many causes; separating out the Doughnut’s effect may not be possible.',
      ],
      sources: ['dealOverview2025', 'maniyur', 'copenhagen2025', 'copenhagenMinutes2025', 'glasgowStudy2026'],
    },
    {
      id: 'power',
      topic: 'politics',
      ask: 'Doesn’t it dodge the question of power?',
      objection:
        'The Doughnut is too soft. It draws a pleasant picture that people across the political spectrum can sign up to, precisely because it avoids the real conflict: who owns what, and who holds power. “Growth agnosticism” is a way of dodging the fight over capitalism.',
      voice: 'A line of criticism from the left — for example, Jordan G. Teicher in Jacobin (2021).',
      shortAnswer:
        'The criticism has weight. The Doughnut is a compass, not a theory of political change, and it does not say who should win which fight. Raworth’s book does take up ownership and distribution — but as design principles, not as a programme of struggle.',
      answer: [
        'In Jacobin, Jordan G. Teicher argues that the framework sidesteps the question of power: it leaves untouched the interests that keep the economy from working for the majority.',
        'Raworth’s book argues that economies should be “distributive by design” — which includes who owns land, enterprises, money creation and knowledge — and “regenerative by design”.',
        'The Doughnut’s broad appeal is both a strength and a risk: very different groups can agree on the goal, but agreeing on the goal does not settle who pays and who gives up power.',
      ],
      skepticRight: [
        'A framework that everyone can endorse can be endorsed without anyone changing course — see the objection about greenwashing.',
        'The Doughnut itself contains no strategy for overcoming resistance from those who gain from overshoot.',
      ],
      contested: [
        'Whether a broad compass that crosses party lines or an openly political programme brings more change is a long-running debate.',
        'From the other side, some critics find the framework already too radical in questioning growth.',
      ],
      sources: ['jacobin2021', 'raworthBook', 'critiqueGrowth'],
    },
  ],
  form: {
    title: 'Your objection',
    lead: 'Didn’t find yours? Put it into words. Then copy it or save it as a file and send it to whoever you like — strong objections make an idea more honest.',
    label: 'Your objection',
    placeholder: 'For example: “What about countries whose economies run on oil?”',
    demoNote:
      'This form is a demonstration. The site has no server, so the text is not sent or stored anywhere — unless you copy it or download the file yourself.',
    copy: 'Copy the text',
    copied: 'Copied to the clipboard',
    copyFailed: 'Copying did not work in this browser. Select the text and copy it by hand.',
    download: 'Download as a text file',
    fileName: 'my-objection.txt',
    empty: 'Write at least one sentence first.',
  },
};
