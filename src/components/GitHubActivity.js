import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FaCodeBranch, FaGithub, FaRegStar } from 'react-icons/fa';
import { HiArrowUpRight } from 'react-icons/hi2';
import { useTranslation } from 'react-i18next';
import useNearViewport from '../useNearViewport';
import useReducedMotion from '../useReducedMotion';
import { SectionHeading } from './Editorial';
import SegmentedTitle from './SegmentedTitle';
import { loadRepositories, profileUrl, readRepositorySnapshot, selectedRepositories } from './githubRepositories';
import '../assets/GitHubActivity.css';

const langColors = { TypeScript: '#3178c6', JavaScript: '#b69a26', 'C#': '#33813a', HTML: '#d05d33', CSS: '#3576ad', Python: '#3572a5', PHP: '#777bb4' };

function useEntrance(reduced) {
  const ref = useRef(null);
  const seen = useRef(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (reduced || typeof IntersectionObserver !== 'function') {
      seen.current = true;
      setPlaying(false);
      return;
    }
    if (seen.current) return;
    let timer;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting) || seen.current) return;
      seen.current = true;
      observer.disconnect();
      setPlaying(true);
      timer = setTimeout(() => setPlaying(false), 1350);
    }, { threshold: .12 });
    observer.observe(ref.current);
    return () => { observer.disconnect(); clearTimeout(timer); };
  }, [reduced]);
  return [ref, playing && !reduced];
}

function RepositoryMetric({ value, label, Icon, playing, delay, format }) {
  const numeral = useRef(null);
  useEffect(() => {
    if (!playing || !value) return;
    const node = numeral.current;
    const start = performance.now() + delay;
    let frame;
    node.textContent = format.format(0);
    const advance = now => {
      const fraction = Math.min(1, Math.max(0, (now - start) / 490));
      node.textContent = format.format(Math.round(value * (1 - (1 - fraction) ** 3)));
      if (fraction < 1) frame = requestAnimationFrame(advance);
    };
    frame = requestAnimationFrame(advance);
    return () => { cancelAnimationFrame(frame); node.textContent = format.format(value); };
  }, [value, playing, delay, format]);
  if (value == null) return null;
  return <span className="github-metric" role="img" aria-label={format.format(value) + ' ' + label}
    style={{ '--metric-start': delay + 'ms' }}>
    <Icon aria-hidden="true" /><span aria-hidden="true" ref={numeral}>{format.format(value)}</span>
    <span aria-hidden="true">{label}</span>
  </span>;
}

function Repository({ repo, index, reduced, format, t }) {
  const delay = index * 75;
  const [ref, playing] = useEntrance(reduced);
  return <article ref={ref} className="github-repo" data-playing={playing || undefined} style={{ '--repo-start': delay + 'ms' }}>
    <a className="github-repo-link" href={repo.url} target="_blank" rel="noreferrer">
      <div className="github-repo-heading"><h3>{repo.name}</h3><HiArrowUpRight aria-hidden="true" /></div>
      <p>{repo.description || t(repo.descriptionKey || 'github.noDescription')}</p>
      <div className="github-repo-meta">
        {repo.language && <span className="github-language"><i aria-hidden="true" style={{ background: langColors[repo.language] || 'var(--metal)' }} />{repo.language}</span>}
        <RepositoryMetric value={repo.stars} label={t('github.stars')} Icon={FaRegStar} playing={playing} delay={delay + 165} format={format} />
        <RepositoryMetric value={repo.forks} label={t('github.forks')} Icon={FaCodeBranch} playing={playing} delay={delay + 255} format={format} />
      </div>
    </a>
  </article>;
}

export default function GitHubActivity() {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage || i18n.language;
  const format = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const segmenter = useMemo(() => typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(locale, { granularity: 'grapheme' }) : null, [locale]);
  const reduced = useReducedMotion();
  const [section, near] = useNearViewport();
  const [header, playing] = useEntrance(reduced);
  const [feed, setFeed] = useState({ repos: [], status: 'loading' });

  useEffect(() => {
    if (!near) return;
    let mounted = true;
    const controller = new AbortController();
    const saved = readRepositorySnapshot();
    if (saved) setFeed(saved);
    const timeout = setTimeout(() => controller.abort(), 8000);
    loadRepositories(controller.signal, saved)
      .then(next => { if (mounted) setFeed(next); })
      .catch(() => { if (mounted) setFeed(saved || { repos: selectedRepositories, status: 'fallback' }); })
      .finally(() => clearTimeout(timeout));
    return () => { mounted = false; clearTimeout(timeout); controller.abort(); };
  }, [near]);

  const savedAt = feed.status === 'cached' ? new Intl.DateTimeFormat(locale, {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  }).format(feed.time) : '';
  return <section ref={section} className="editorial-section p2-github" id="github-activity" aria-labelledby="github-title">
    <div className="portfolio-container github-spread">
      <div className="github-intro" ref={header} data-playing={playing || undefined}>
        <SectionHeading kicker={t('github.kicker')} id="github-title"
          title={<SegmentedTitle text={t('github.title')} segmenter={segmenter} prefix="github" />} />
        <a className="github-profile editorial-text-link" href={profileUrl} target="_blank" rel="noreferrer">
          <FaGithub aria-hidden="true" />@bhavik1094<HiArrowUpRight aria-hidden="true" />
        </a>
      </div>
      <div className="github-repositories">
        <p className="github-fetch-status" role="status">{t('github.' + feed.status, { time: savedAt })}</p>
        <div className="github-repo-list" aria-busy={feed.status === 'loading'}>
          {feed.repos.map((repo, index) => <Repository key={repo.url} repo={repo} index={index} reduced={reduced} format={format} t={t} />)}
        </div>
      </div>
    </div>
  </section>;
}
