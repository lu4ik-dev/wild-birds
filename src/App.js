import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import content from './content';
import birds from './data/birds.json';
import questions from './data/questions.json';
import { matchBird, readLocal, readResult, resultHash, traits, writeLocal } from './match';
import './App.css';
import './map.css';

const asset = path => (process.env.PUBLIC_URL || '.') + '/' + path;
const routes = ['map', 'atlas', 'quiz', 'journal', 'result'];
const destinations = ['atlas', 'quiz', 'journal'];
const locations = { atlas: 'atlas', quiz: 'quiz', journal: 'journal', result: 'quiz' };
const preloadedLocations = new Set();

function preloadLocation(page) {
  const name = locations[page];
  if (!name || preloadedLocations.has(name)) return;
  preloadedLocations.add(name);
  const image = new Image();
  image.src = asset('art/locations/' + name + '.webp');
}

const districtMotion = { atlas: 'left', quiz: 'up', journal: 'right' };
const returnMotion = { atlas: 'right', quiz: 'down', journal: 'left' };
const descriptionParagraphs = text => text.trim().split(/\s*\n\s*\n\s*/);
const icons = {
  map: 'M1 4l4-2 6 3 4-2v9l-4 2-6-3-4 2zm4-2v9m6-6v9',
  atlas: 'M8 4C6 2 3 2 1 3v10c2-1 5-1 7 1 2-2 5-2 7-1V3c-2-1-5-1-7 1zm0 0v10',
  quiz: 'M3 9V7l2-4h2l1 5 1-5h2l2 4v2m-10 0a3 3 0 106 0 3 3 0 00-6 0zm6 0a3 3 0 106 0 3 3 0 00-6 0z',
  journal: 'M4 2h10v12H4zm-2 3h4M2 8h4m-4 3h4m2-6h4m-4 3h4',
  arrow: 'M2 8h11m-4-4l4 4-4 4',
  pin: 'M8 14l-4-5a5 5 0 118 0zm1-7a1 1 0 11-2 0 1 1 0 012 0z',
  star: 'M8 1v14M1 8h14M4 4l8 8m0-8l-8 8'
};

function Icon({ name }) {
  return <svg className="icon" viewBox="0 0 16 16" aria-hidden="true"><path d={icons[name]} fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="square" strokeLinejoin="miter" /></svg>;
}

function Lettering({ text }) {
  let index = 0;
  return <><span className="sr-only">{text.replaceAll('\n', ' ')}</span><span aria-hidden="true" className="lettering" key={text}>
    {text.split('\n').map((line, lineIndex) => <span className="letter-line" key={lineIndex}>
      {line.split(' ').map((word, wordIndex) => <span className="word" key={wordIndex}>
        {Array.from(word).map((letter, i) => <span className="letter" key={i} style={{ '--delay': Math.min(index++ * 24, 440) + 'ms' }}>{letter}</span>)}
      </span>)}
    </span>)}
  </span></>;
}

function useReveal(ref, reset) {
  useEffect(() => {
    if (!window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const elements = ref.current?.querySelectorAll('[data-reveal]:not(.shown)');
    if (!elements?.length) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        target.classList.add('shown');
        observer.unobserve(target);
      });
    }, { threshold: 0.08 });
    elements.forEach(element => {
      element.classList.add('waiting');
      observer.observe(element);
    });
    return () => {
      observer.disconnect();
      elements.forEach(element => element.classList.remove('waiting'));
    };
  }, [ref, reset]);
}

function routeFromHash(hash) {
  const page = hash.slice(1).split('/')[0];
  return routes.includes(page) ? page : 'map';
}

function Map({ t }) {
  return <>
    <section className="hero">
      <div>
        <p className="eyebrow intro-reveal"><Icon name="star" />{t.reserve}</p>
        <h1><Lettering text={t.title} /></h1>
      </div>
      <div className="hero-aside intro-reveal">
        <p>{t.intro}</p>
        <div className="stats">
          <span><strong>{birds.length}</strong>{t.species}</span><span><strong>{questions.length}</strong>{t.questions}</span>
        </div>
      </div>
    </section>
    <section className="map-frame intro-reveal" aria-label={t.map}>
      <div className="map-toolbar"><span><Icon name="map" />{t.mapLabel}</span><span><Icon name="pin" />{t.mapHint}</span></div>
      <div className="scene">
        <picture><source media="(max-width: 620px), (max-width: 900px) and (orientation: portrait)" srcSet={asset('art/reserve-mobile.webp')} /><img className="scene-image" src={asset('art/reserve.webp')} alt="" fetchPriority="high" /></picture>
        {destinations.map((route, i) => <a className={'map-stop stop-' + route} href={'#' + route} key={route} onPointerEnter={() => preloadLocation(route)} onFocus={() => preloadLocation(route)} style={{ '--delay': 220 + i * 95 + 'ms' }}>
          <span className="stop-icon"><Icon name={route} /></span>
          <span className="stop-copy"><small>{t.stops[i]}</small><strong>{t[route]}</strong></span>
          <Icon name="arrow" />
        </a>)}
      </div>
    </section>
  </>;
}

function SectionTitle({ label, title, description, t, back }) {
  return <header className="section-title">
    <a className="back" href={back ? '#atlas' : '#map'}><Icon name="arrow" />{back ? t.backAtlas : t.back}</a>
    {label && <p className="eyebrow intro-reveal">{label}</p>}
    <h1><Lettering text={title} /></h1>
    {description && <p className="section-description intro-reveal">{description}</p>}
  </header>;
}

function BirdImage({ bird, eager }) {
  return <img className="bird" src={asset(bird.image)} alt="" width="128" height="120" loading={eager ? 'eager' : 'lazy'} />;
}

function Atlas({ t, lang }) {
  const [query, setQuery] = useState('');
  const [habitat, setHabitat] = useState('');
  const key = query.trim().toLocaleLowerCase();
  const filtered = birds.filter(bird => (!habitat || bird.habitat === habitat) &&
    [bird.name.en, bird.name.ru, bird.latin].some(name => name.toLocaleLowerCase().includes(key)));
  const grid = useRef(null);
  useReveal(grid, key + '|' + habitat);

  return <>
    <SectionTitle label={t.stops[0]} title={t.atlas} description={t.atlasIntro} t={t} />
    <div className="filters intro-reveal">
      <input type="search" aria-label={t.search} placeholder={t.search} value={query} onChange={event => setQuery(event.target.value)} />
      <select aria-label={t.habitat} value={habitat} onChange={event => setHabitat(event.target.value)}>
        <option value="">{t.all}</option>
        {Object.entries(t.habitats).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
    </div>
    <div className="atlas-grid" ref={grid}>
      {filtered.map((bird, i) => <a className="bird-card" data-reveal key={bird.id} href={'#atlas/' + bird.id} style={{ '--delay': (i % 4) * 55 + 'ms' }}>
        <div className={'bird-stage habitat-' + bird.habitat}><BirdImage bird={bird} /><span className="tag">{t.habitats[bird.habitat]}</span></div>
        <div className="card-title"><div><strong>{bird.name[lang]}</strong><em>{bird.latin}</em></div><Icon name="arrow" /></div>
      </a>)}
    </div>
    {!filtered.length && <p className="empty" role="status">{t.noBirds}</p>}
  </>;
}

function Entry({ bird, lang, t }) {
  if (!bird) return <SectionTitle title={t.missing} back t={t} />;
  return <>
    <SectionTitle label={t.atlas} title={bird.name[lang]} back t={t} />
    <article className="entry panel intro-reveal">
      <div className={'bird-stage habitat-' + bird.habitat}><BirdImage bird={bird} eager /></div>
      <div className="entry-copy"><em>{bird.latin}</em>{descriptionParagraphs(bird.description[lang]).map((paragraph, i) => <p key={i}>{paragraph}</p>)}<span className="tag">{t.habitats[bird.habitat]}</span></div>
    </article>
  </>;
}

function validAnswer(answer) {
  return Number.isInteger(answer) && answer >= 0 && answer <= 4;
}

function readAnswers() {
  const saved = readLocal('answers', {});
  if (!saved || typeof saved !== 'object') return {};
  return Object.fromEntries(questions.filter(question => validAnswer(saved[question.id])).map(question => [question.id, saved[question.id]]));
}

function Quiz({ lang, t, onComplete, startImmediately }) {
  const [answers, setAnswers] = useState(readAnswers);
  const [active, setActive] = useState(startImmediately);
  const [step, setStep] = useState(() => {
    const next = questions.findIndex(question => !validAnswer(answers[question.id]));
    return next < 0 ? 0 : next;
  });
  const questionTitle = useRef(null);
  const question = questions[step];
  const answered = Object.keys(answers).length;

  function select(index) {
    const changed = { ...answers, [question.id]: index };
    setAnswers(changed);
    writeLocal('answers', changed);
  }

  function goTo(index) {
    setStep(index);
    questionTitle.current?.focus();
  }

  function next() {
    if (step < questions.length - 1) {
      goTo(step + 1);
    } else if (answered === questions.length) {
      onComplete(matchBird(answers));
      writeLocal('answers', {});
    } else {
      goTo(questions.findIndex(item => !validAnswer(answers[item.id])));
    }
  }

  function restart() {
    setAnswers({});
    setStep(0);
    setActive(true);
    writeLocal('answers', {});
  }

  if (!active) return <>
    <SectionTitle label={t.stops[1]} title={t.quiz} description={t.quizIntro} t={t} />
    <div className="panel quiz-start intro-reveal">
      <div className="quiz-emblem"><BirdImage bird={birds.find(bird => bird.id === 'kingfisher') || birds[0]} eager /></div>
      <div><p>{t.quizNote}</p>
        <button className="primary" onClick={() => setActive(true)}>{answered ? t.resume : t.start}<Icon name="arrow" /></button>
        {!!answered && <button className="quiet" onClick={restart}>{t.restart}</button>}
      </div>
    </div>
  </>;

  return <>
    <SectionTitle label={t.stops[1]} title={t.quiz} t={t} />
    <section className="panel quiz-panel intro-reveal">
      <div className="quiz-progress"><span>{String(step + 1).padStart(2, '0')} / {questions.length}</span>
        <progress value={answered} max={questions.length} aria-label={t.questions} /></div>
      <h2 tabIndex="-1" ref={questionTitle} id="question-title"><Lettering text={question.prompt[lang]} /></h2>
      <fieldset key={question.id} className="choices" aria-describedby="question-title">
        <legend>{t.choose}</legend>
        {t.choices.map((choice, index) => <label key={index} className="choice">
          <input type="radio" name={question.id} checked={answers[question.id] === index} onChange={() => select(index)} />
          <span className="choice-index" aria-hidden="true">{index + 1}</span><span>{choice}</span>
        </label>)}
      </fieldset>
      <div className="quiz-steps">
        <button className="quiet reverse" disabled={step === 0} onClick={() => goTo(step - 1)}><Icon name="arrow" />{t.previous}</button>
        <button className="primary" disabled={!validAnswer(answers[question.id])} onClick={next}>
          {step === questions.length - 1 && answered === questions.length ? t.finish : t.next}<Icon name="arrow" />
        </button>
      </div>
    </section>
  </>;
}

function Result({ hash, lang, t, journal }) {
  const [copy, setCopy] = useState('');
  const result = readResult(hash);
  if (!result) return <SectionTitle title={t.missing} t={t} />;
  const bird = birds.find(item => item.id === result.bird);

  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopy('copied');
    } catch {
      setCopy('copyFailed');
    }
  }

  return <>
    <SectionTitle label={t.result} title={bird.name[lang]} t={t} />
    <div className="result-layout intro-reveal">
      <article className="panel entry">
        <div className={'bird-stage habitat-' + bird.habitat}><BirdImage bird={bird} eager /></div>
        <div className="entry-copy">
          <span className="match">{result.match}% <small>{t.match}</small></span>
          <p>{descriptionParagraphs(bird.description[lang])[0]}</p>
          <a className="primary" href={'#atlas/' + bird.id}>{t.readBird}<Icon name="arrow" /></a>
        </div>
      </article>
      <section className="panel profile">
        <h2>{t.profile}</h2>
        {traits.map((trait, index) => <div className="trait" key={trait}>
          <div><span>{t.traits[trait]}</span><strong>{result.scores[index]}%</strong></div>
          <meter min="0" max="100" value={result.scores[index]} aria-label={t.traits[trait]} />
        </div>)}
      </section>
    </div>
    <div className="result-actions intro-reveal">
      <button className="quiet" onClick={share}>{t.share}</button>
      <a className="quiet" href="#quiz/play" onClick={() => writeLocal('answers', {})}>{t.restart}<Icon name="arrow" /></a>
      {journal.some(entry => resultHash(entry) === hash) && <span>{t.saved}</span>}
      <span role="status">{copy && t[copy]}</span>
      {copy === 'copyFailed' && <input readOnly value={window.location.href} aria-label={t.share} onFocus={event => event.target.select()} />}
    </div>
  </>;
}

function Journal({ journal, lang, t }) {
  const list = useRef(null);
  useReveal(list, journal);
  const entries = journal.filter(entry => entry && Array.isArray(entry.scores) && readResult(resultHash(entry)));

  return <>
    <SectionTitle label={t.stops[2]} title={t.journal} description={t.journalIntro} t={t} />
    {!entries.length && <div className="panel empty intro-reveal"><p>{t.empty}</p><a className="primary" href="#quiz">{t.start}<Icon name="arrow" /></a></div>}
    <div className="journal-list" ref={list}>
      {entries.map((entry, i) => {
        const bird = birds.find(item => item.id === entry.bird);
        return <a className="panel journal-entry" href={resultHash(entry)} data-reveal key={entry.date + '-' + i}>
          <BirdImage bird={bird} /><div><strong>{bird.name[lang]}</strong><time dateTime={entry.date}>{new Date(entry.date).toLocaleDateString(lang)}</time></div>
          <span>{entry.match}%</span><Icon name="arrow" />
        </a>;
      })}
    </div>
  </>;
}

export default function App() {
  const [lang, setLang] = useState(() => readLocal('lang', 'en') === 'ru' ? 'ru' : 'en');
  const [hash, setHash] = useState(() => window.location.hash);
  const [motion, setMotion] = useState('');
  const [journal, setJournal] = useState(() => {
    const data = readLocal('journal', []);
    return Array.isArray(data) ? data.filter(entry => entry && Array.isArray(entry.scores) && readResult(resultHash(entry))) : [];
  });
  const pageElement = useRef(null);
  const page = routeFromHash(hash);
  const t = content[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = lang === 'ru' ? 'Дикие птицы — пиксельный заповедник' : 'Wild Bird — The Pixel Reserve';
    writeLocal('lang', lang);
  }, [lang]);

  useEffect(() => {
    let displayedHash = window.location.hash;
    let navigation = 0;
    let transition;

    async function move(next, direction, reduce, ticket) {
      const swap = () => {
        if (ticket !== navigation) return;
        displayedHash = next;
        setMotion(reduce ? '' : 'slide-' + direction + (document.startViewTransition ? '' : ' slide-fallback'));
        setHash(next);
      };
      if (document.startViewTransition && !reduce) {
        document.documentElement.dataset.swipe = direction;
        document.documentElement.dataset.approach = routeFromHash(displayedHash) === 'map' ? (locations[routeFromHash(next)] || '') : '';
        const active = document.startViewTransition(() => flushSync(swap));
        transition = active;
        await active.finished.catch(() => {});
        if (transition === active) transition = null;
      } else {
        flushSync(swap);
        if (!reduce) await new Promise(resolve => setTimeout(resolve, 610));
      }
    }

    async function onNavigate() {
      const next = window.location.hash;
      const ticket = ++navigation;
      transition?.skipTransition();
      if (next === displayedHash) return;
      const from = routeFromHash(displayedHash);
      const to = routeFromHash(next);
      preloadLocation(to);
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const crossesReserve = (from === 'journal' && to === 'atlas') || (from === 'atlas' && to === 'journal');
      if (crossesReserve) {
        await move('#map', returnMotion[from], reduce, ticket);
        await new Promise(resolve => setTimeout(resolve, 160));
        if (ticket !== navigation) return;
      }
      const direction = from === to
        ? (next.length < displayedHash.length ? 'right' : 'left')
        : to === 'map' ? (returnMotion[from] || 'right') : (districtMotion[to] || 'left');
      await move(next, direction, reduce, ticket);
    }
    window.addEventListener('hashchange', onNavigate);
    return () => {
      navigation++;
      transition?.skipTransition();
      window.removeEventListener('hashchange', onNavigate);
    };
  }, []);

  useEffect(() => {
    if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
    pageElement.current?.focus({ preventScroll: true });
  }, [hash]);

  function finish(result) {
    const entries = [{ ...result, date: new Date().toISOString() }, ...journal].slice(0, 40);
    setJournal(entries);
    writeLocal('journal', entries);
    window.location.hash = resultHash(result);
  }

  const [, subpage] = hash.slice(1).split('/');
  let screen;
  if (page === 'atlas') screen = subpage ? <Entry bird={birds.find(item => item.id === subpage)} lang={lang} t={t} /> : <Atlas t={t} lang={lang} />;
  else if (page === 'quiz') screen = <Quiz lang={lang} t={t} onComplete={finish} startImmediately={subpage === 'play'} />;
  else if (page === 'result') screen = <Result hash={hash} lang={lang} t={t} journal={journal} />;
  else if (page === 'journal') screen = <Journal journal={journal} lang={lang} t={t} />;
  else screen = <Map t={t} />;

  return <>
    <header className="site-header">
      <div className="shell header-layout">
        <a href="#map" className="brand"><img src={asset('art/logo.png')} alt="" width="38" height="38" /><span>WILD BIRD</span></a>
        <nav className="nav" aria-label={t.mainNav}>
          {['map', ...destinations].map(route => <a href={'#' + route} key={route} onPointerEnter={() => preloadLocation(route)} onFocus={() => preloadLocation(route)} aria-current={page === route ? 'page' : undefined}><Icon name={route} />{t[route]}</a>)}
        </nav>
        <div className="languages" role="group" aria-label={t.language}>
          {['en', 'ru'].map(language => <button key={language} type="button" lang={language} aria-label={language === 'en' ? 'English' : 'Русский'} aria-pressed={lang === language} onClick={() => setLang(language)}>{language.toUpperCase()}</button>)}
        </div>
      </div>
    </header>
    <div className="page-window">
      <main className={('page ' + (page === 'map' ? 'map-page ' : 'location-page ') + motion).trim()} key={hash} ref={pageElement} tabIndex="-1">
        {page === 'map' ? screen : <>
          <div className={'location-backdrop location-' + locations[page]} aria-hidden="true">
            <img src={asset('art/locations/' + locations[page] + '.webp')} alt="" fetchPriority="high" />
          </div>
          <div className="shell section-body">{screen}</div>
        </>}
      </main>
    </div>
    <footer className="shell site-footer"><span><img src={asset('art/logo.png')} alt="" width="20" height="20" />WILD BIRD</span><span>{t.footer}</span></footer>
  </>;
}
