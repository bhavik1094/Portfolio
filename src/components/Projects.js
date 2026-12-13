import React, { useEffect, useMemo, useRef, useState } from 'react';
import useReducedMotion from '../useReducedMotion';
import useNearViewport from '../useNearViewport';
import { FaGithub } from 'react-icons/fa';
import { HiArrowUpRight, HiXMark } from 'react-icons/hi2';
import { readContentList } from '../readContentList';
import { useTranslation } from 'react-i18next';
import AccessibleDialog from './AccessibleDialog';
import ProjectShowcase from './ProjectShowcase';
import InvoiceFlowScene from './InvoiceFlowScene';
import LuxoraScene from './LuxoraScene';
import InvoxaScene from './InvoxaScene';
import AureliaScene from './AureliaScene';
import SolarScene from './SolarScene';
import NastaScene from './NastaScene';
import SmartGadgetsScene from './SmartGadgetsScene';
import resolveProjectAssets from './projectAssets';
import '../assets/Projects.css';

import { projectMetadata } from '../seo/projects.mjs';
import { route } from '../seo/routes.mjs';
import { observeShowcase, track } from '../seo/analytics';

const filterCategories = [
  { id: 'all', labelKey: 'projects.filterAll' },
  { id: 'dashboard', labelKey: 'projects.filterDashboards' },
  { id: 'website', labelKey: 'projects.filterWebsites' },
];

const coverFiles = new Set(Object.keys(import.meta.glob('/public/media/covers/*.webp')));

/** No image source is emitted until a matching local file exists. */
export const ProjectArtwork = ({ project, featured = false }) => {
  const [failedSource, setFailedSource] = useState(null);
  const [failedCover, setFailedCover] = useState(null);
  const { t } = useTranslation();
  const showImage = Boolean(project.imageUrl && project.imageUrl !== failedSource);
  const decorative = !showImage || project.imageDecorative;
  const cover = !showImage && project.coverUrl && project.coverUrl !== failedCover;
  return <div className={`work-art work-art-${project.tone}${featured ? ' work-art-featured' : ''}`} aria-hidden={showImage ? undefined : true}>
    {showImage ? <div className={`work-art-image-frame${project.imageMobile ? ' work-art-image-mobile' : ''}`}><img className="work-art-image" src={project.imageUrl} alt={project.screenshotAlt}
      loading={featured ? 'eager' : 'lazy'} decoding="async" onError={() => setFailedSource(project.imageUrl)} /></div>
      : cover ? <img className="work-cover" src={project.coverUrl} alt="" loading={featured ? 'eager' : 'lazy'} decoding="async" onError={() => setFailedCover(project.coverUrl)} />
      : <><strong className="work-art-name">{project.title}</strong><div className="work-art-bottom" aria-hidden="true">{project.technologies.slice(0, 3).map((tech) => <span key={tech}>{tech}</span>)}</div></>}
    <span className="work-art-caption">{t(`projects.${decorative ? 'decorativePreview' : 'screenshotLabel'}`)}</span>
  </div>;
};

const ProjectLinks = ({ project, t }) => <div className="work-links" data-project={project.id}>
  {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" onClick={(event) => event.stopPropagation()}><FaGithub aria-hidden="true" />{t('projects.github')}<span className="sr-only"> — {project.title}</span></a>}
  {project.liveUrl && <a data-event="live_demo" href={project.liveUrl} target="_blank" rel="noopener noreferrer" onClick={(event) => event.stopPropagation()}>{t('projects.liveDemo')}<HiArrowUpRight aria-hidden="true" /><span className="sr-only"> — {project.title}</span></a>}
</div>;

const ProjectTitle = ({ project }) => project.id === 'luxora-ecommerce'
  ? project.title.split(' ').map((word, index) =>
    <React.Fragment key={index}>{index > 0 && ' '}<span className="luxora-title-word">{word}</span></React.Fragment>)
  : project.title;

const ProjectGallery = ({ project, number, t }) => {
  const [failed, setFailed] = useState([]);
  const assets = project.assets || [];
  return <div className="work-case-gallery" data-project={project.id}>
    {assets.length ? assets.map((asset, index) => <figure className={`work-gallery-frame${asset.mobile ? ' work-gallery-mobile' : ''}`} key={asset.src}>
      {failed.includes(asset.src)
        ? <ProjectArtwork project={{ ...project, imageUrl: undefined }} number={number} />
        : <img src={asset.src} srcSet={asset.srcSet}
          sizes={['invoxa', 'aurelia-admin', 'adhyashakti-solar', 'shree-krishna-nasta-house', 'smartgadgets'].includes(project.id) && index > 0 ? '(max-width: 700px) 90vw, 440px' : '(max-width: 900px) 90vw, 900px'} width={asset.width} height={asset.height}
          alt={asset.alt || (index === 0 ? project.screenshotAlt : `${project.screenshotAlt} — ${index + 1}`)} loading="lazy" decoding="async" onError={() => setFailed((previous) => [...previous, asset.src])} />}
      <figcaption><span>{String(index + 1).padStart(2, '0')}</span>
        {asset.view && !failed.includes(asset.src) ? <a href={asset.src} target="_blank" rel="noopener noreferrer"
          aria-label={t('projects.openScreenshot', { name: asset.alt })}>{asset.alt}<HiArrowUpRight aria-hidden="true" /></a>
          : t(`projects.${asset.decorative || failed.includes(asset.src) ? 'decorativePreview' : 'screenshotLabel'}`)}</figcaption>
    </figure>) : <figure className="work-gallery-frame"><ProjectArtwork project={{ ...project, imageUrl: undefined }} number={number} /><figcaption>{t('projects.decorativePreview')}</figcaption></figure>}
    {!assets.some((asset) => !asset.decorative && !failed.includes(asset.src)) && <p className="work-gallery-notice">{t('projects.galleryPending')}</p>}
  </div>;
};

const useImmersiveShowcase = (reducedMotion) => {
  const [eligible, setEligible] = useState(() => window.matchMedia?.('(min-width: 1024px) and (pointer: fine)').matches ?? false);
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const query = window.matchMedia('(min-width: 1024px) and (pointer: fine)');
    const sync = () => setEligible(query.matches);
    sync();
    if (query.addEventListener) query.addEventListener('change', sync);
    else query.addListener?.(sync);
    return () => {
      if (query.removeEventListener) query.removeEventListener('change', sync);
      else query.removeListener?.(sync);
    };
  }, []);
  return eligible && !reducedMotion;
};

const Projects = () => {
  const [selectedId, setSelectedId] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const { t, i18n } = useTranslation();
  const reduceMotion = useReducedMotion();
  const immersive = useImmersiveShowcase(reduceMotion);
  const endRef = useRef(null);
  const [sectionRef, loadArtwork] = useNearViewport();
  const caseDestination = useRef(null);
  const projects = useMemo(() => {
    return readContentList(i18n, 'projects.items').map((item) => {
      const metadata = projectMetadata[item.id];
      const assets = resolveProjectAssets(item.id).map(asset => asset.view
        ? { ...asset, alt: asset.view === metadata.lead ? item.screenshotAlt : t(`projects.${metadata.device}Views.${asset.view}`) }
        : asset);
      const preview = assets.find((asset) => !asset.mobile) || assets[0];
      const screens = Object.fromEntries(assets.filter(asset => asset.view).map(asset => [asset.view, asset]));
      return {
        ...item, ...metadata, screens, sceneDevice: screens[metadata.lead] && metadata.device,
        coverUrl: coverFiles.has(`/public/media/covers/${item.id}.webp`) ? `${import.meta.env.BASE_URL}media/covers/${item.id}.webp` : undefined,
        assets, imageUrl: preview?.src, imageDecorative: preview?.decorative, imageMobile: preview?.mobile,
      };
    });
  }, [t, i18n]);
  const featuredProject = projects[0];
  const [activeId, setActiveId] = useState(featuredProject.id);
  const filteredProjects = useMemo(() => projects.filter((project) => activeCategory === 'all' || project.category.includes(activeCategory)), [projects, activeCategory]);
  const selected = projects.find((project) => project.id === selectedId);

  const renderArtwork = (project, featured) => {
    if (!loadArtwork) return null;
    if (!project.sceneDevice) return <ProjectArtwork project={project} featured={featured} />;
    const fallback = <ProjectArtwork project={{ ...project, imageUrl: undefined }} />;
    if (project.sceneDevice === 'gadgets') return <SmartGadgetsScene screens={project.screens} expanded={immersive} fallback={fallback} />;
    if (project.sceneDevice === 'nasta') return <NastaScene screens={project.screens} expanded={immersive} fallback={fallback} />;
    if (project.sceneDevice === 'solar') return <SolarScene screens={project.screens} expanded={immersive} fallback={fallback} />;
    if (project.sceneDevice === 'aurelia') return <AureliaScene screens={project.screens} expanded={immersive} fallback={fallback} />;
    if (project.sceneDevice === 'invoxa') return <InvoxaScene screens={project.screens} showPanels={immersive} fallback={fallback} />;
    if (project.sceneDevice === 'luxora') return <LuxoraScene screens={project.screens} fallback={fallback} />;
    return <InvoiceFlowScene screens={project.screens} dashboardAlt={project.screenshotAlt} fallback={fallback} />;
  };

  useEffect(() => {
    if (selectedId && !projects.some((project) => project.id === selectedId)) setSelectedId(null);
  }, [projects, selectedId, i18n.language]);

  const openCase = id => { track('case_study_open', id); setSelectedId(id); };
  useEffect(() => observeShowcase(sectionRef.current), [sectionRef]);
  const chooseCategory = (category) => {
    const visible = projects.filter((project) => category === 'all' || project.category.includes(category));
    setActiveCategory(category);
    setActiveId((previous) => visible.some((project) => project.id === previous) ? previous : visible[0].id);
  };

  const filters = <div className="work-filters" role="group" aria-label={t('projects.title')}>
    {filterCategories.filter((category) => category.id === 'all' || projects.some((project) => project.category.includes(category.id))).map((category) => <button key={category.id} type="button" aria-pressed={activeCategory === category.id} className="work-filter" onClick={() => chooseCategory(category.id)}>{t(category.labelKey)}</button>)}
  </div>;

  const renderCopy = (project, scene = false) => <>
    {project.featured && <span className="work-kicker">{t('projects.featuredKicker')}</span>}
    <h3><a href={import.meta.env.BASE_URL + route(i18n.resolvedLanguage, project.id)} onClick={event => event.stopPropagation()}><ProjectTitle project={project} /></a></h3>
    {project.categoryLabel && <p className="work-project-category">{project.categoryLabel}</p>}
    <p className={project.id === featuredProject.id ? 'work-featured-overview' : 'work-description'}>{scene ? project.story : project.description || project.overview}</p>
    {!scene && project.architecture?.length > 0 && <ul className="work-architecture">{project.architecture.map((item) => <li key={item}>{item}</li>)}</ul>}
    {!scene && project.features?.length > 0 && <ul className="work-highlights" aria-label={t('projects.featuresLabel')}>{project.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>}
    <ul className="work-tech" aria-label={t('projects.technologiesLabel')}>{project.technologies.map((tech) => <li key={tech}>{tech}</li>)}</ul>
    <ProjectLinks project={project} t={t} />
  </>;

  return <section ref={sectionRef} className={`projects-section work-section${immersive ? ' work-immersive' : ' work-static'}`} id="projects" aria-labelledby="work-title">
    <div className="work-heading portfolio-container"><span className="work-kicker">{t('projects.kicker')}</span><h2 id="work-title">{t('projects.title')}</h2></div>
    {immersive ? <ProjectShowcase projects={filteredProjects} activeId={activeId} onActiveIdChange={setActiveId} onOpen={openCase} t={t} filters={filters} renderCopy={renderCopy} renderArtwork={renderArtwork} endRef={endRef} />
      : <div className="portfolio-container">{filters}<div className="work-list">
        {filteredProjects.map((project, index) => {
          const primary = project.id === featuredProject.id;
          const number = index + 1;
          return <article className={`work-editorial-row ${primary ? 'work-featured' : 'work-card'} work-scene-${project.tone}`} key={project.id} onClick={() => openCase(project.id)}>
            <span className="work-row-index" aria-hidden="true">{String(number).padStart(2, '0')}</span>
            <button className={`work-open${primary ? ' work-featured-visual' : ''}`} type="button" aria-label={`${t('projects.viewDetails')}: ${project.title}`}>
              {renderArtwork(project, primary)}<span className="work-open-arrow"><HiArrowUpRight aria-hidden="true" /></span>
            </button>
            <div className={`work-card-content${primary ? ' work-featured-content' : ''}`}>{renderCopy(project)}</div>
          </article>;
        })}
      </div></div>}
    {immersive && <div ref={endRef} className="work-showcase-exit" id="projects-end" role="group" tabIndex={-1} aria-label={t('projects.skipShowcase')} />}
    {immersive && <div className="portfolio-container"><details className="work-page-index">
      <summary>{t('seo.projectIndex')}</summary>
      <ul>{projects.map(project => <li key={project.id}><a href={import.meta.env.BASE_URL + route(i18n.resolvedLanguage, project.id)}>{project.title}</a></li>)}</ul>
    </details></div>}
    <AccessibleDialog isOpen={Boolean(selected)} onClose={() => setSelectedId(null)} titleId="work-dialog-title" returnFocusRef={caseDestination}>
      {selected && <>
        <div className="portfolio-dialog-header"><div><span className="portfolio-dialog-kicker">{t('projects.kicker')}</span><h2 className="portfolio-dialog-title" id="work-dialog-title"><ProjectTitle project={selected} /></h2></div><button type="button" className="portfolio-dialog-close" data-dialog-close aria-label={t('projects.closeDetails')} onClick={() => setSelectedId(null)}><HiXMark aria-hidden="true" /></button></div>
        <div className="work-dialog-body">
          <div className="work-case-intro"><p className="work-project-category">{selected.scope}</p>
            <p className="case-story">{selected.story}</p>
            {selected.categoryLabel && <p className="work-project-category">{selected.categoryLabel}</p>}
            <p>{selected.description}</p><ProjectLinks project={selected} t={t} />
            <a className="editorial-text-link" href={import.meta.env.BASE_URL + route(i18n.resolvedLanguage, selected.id)}>{t('seo.openPage')}<HiArrowUpRight aria-hidden="true" /></a>
          </div>
          <section className="work-case-visuals" aria-labelledby="work-gallery-title"><h3 id="work-gallery-title">{t('projects.galleryLabel')}</h3><ProjectGallery project={selected} number={projects.indexOf(selected) + 1} t={t} /></section>
          <div className="work-case-columns">
            <div>{selected.overview && selected.overview !== selected.description && <section className="work-detail-section" aria-labelledby="work-overview-title"><h3 id="work-overview-title">{t('projects.overviewLabel')}</h3><p>{selected.overview}</p></section>}
              {selected.problemSolved && <section className="work-detail-section" aria-labelledby="work-problem-title"><h3 id="work-problem-title">{t('projects.problemLabel')}</h3><p>{selected.problemSolved}</p></section>}
              {selected.features?.length > 0 && <section className="work-detail-section" aria-labelledby="work-features-title"><h3 id="work-features-title">{t('projects.featuresLabel')}</h3><ul className="work-highlights">{selected.features.map((feature) => <li key={feature}>{feature}</li>)}</ul></section>}</div>
            <div>{(selected.implementation || selected.architecture)?.length > 0 && <section className="work-detail-section" aria-labelledby="work-implementation-title"><h3 id="work-implementation-title">{t('projects.implementationLabel')}</h3><ul className="work-detail-list">{(selected.implementation || selected.architecture).map((item) => <li key={item}>{item}</li>)}</ul></section>}
              <section className="work-detail-section" aria-labelledby="work-technologies-title"><h3 id="work-technologies-title">{t('projects.technologiesLabel')}</h3><ul className="work-tech">{selected.technologies.map((tech) => <li key={tech}>{tech}</li>)}</ul></section></div>
          </div>
          <a className="editorial-text-link case-contact" href="#contact" onClick={(event) => {
            event.preventDefault();
            caseDestination.current = document.getElementById('contact-title');
            if (window.location.hash !== '#contact') window.history.pushState(null, '', '#contact');
            setSelectedId(null);
          }}>{t('about.hireMe')}<HiArrowUpRight aria-hidden="true" /></a>
        </div>
      </>}
    </AccessibleDialog>
  </section>;
};

export default Projects;
